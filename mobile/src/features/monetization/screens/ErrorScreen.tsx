import React from 'react';
import {
  ScrollView,
  View,
  Linking,
  Alert,
  Platform,
} from 'react-native';
import {
  VStack,
  HStack,
  Text,
  Button,
  Box,
  Pressable,
  Icon,
  useTheme,
} from 'native-base';
import {
  XCircle,
  AlertTriangle,
  CreditCard,
  RefreshCw,
  ArrowLeft,
  Mail,
  Phone,
  MessageCircle,
  Shield,
  Clock,
  Ban,
  Wifi,
  HelpCircle,
} from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useI18n } from '@/i18n/hooks';

/**
 * ErrorScreen
 *
 * Displays subscription payment errors with helpful troubleshooting guidance.
 * Follows WCAG 2.1 AA accessibility standards with empathetic, non-judgmental messaging.
 *
 * Features:
 * - Multiple error type handling with specific guidance
 * - Clear troubleshooting steps
 * - Multiple support channels (email, chat, phone)
 * - Security reassurance
 * - Accessibility: VoiceOver/TalkBack support, semantic labels
 *
 * @example
 * // Navigate with error reason
 * router.push({
 *   pathname: '/subscription/error',
 *   params: { reason: 'card_declined' }
 * });
 */

interface ErrorInfo {
  titleKey: string;
  descriptionKey: string;
  icon: React.ComponentType<any>;
  iconName: string;
  actionTextKey: string;
  actionRoute: string;
  severity: 'error' | 'warning' | 'info';
  troubleshootingKeys: string[];
}

const ERROR_TYPES: Record<string, ErrorInfo> = {
  card_declined: {
    titleKey: 'monetization:error.cardDeclined.title',
    descriptionKey: 'monetization:error.cardDeclined.description',
    icon: CreditCard,
    iconName: 'card-declined',
    actionTextKey: 'monetization:error.cardDeclined.action',
    actionRoute: '/subscription/checkout',
    severity: 'error',
    troubleshootingKeys: [
      'monetization:error.cardDeclined.step1',
      'monetization:error.cardDeclined.step2',
      'monetization:error.cardDeclined.step3',
      'monetization:error.cardDeclined.step4',
      'monetization:error.cardDeclined.step5',
    ],
  },

  insufficient_funds: {
    titleKey: 'monetization:error.insufficientFunds.title',
    descriptionKey: 'monetization:error.insufficientFunds.description',
    icon: Ban,
    iconName: 'insufficient-funds',
    actionTextKey: 'monetization:error.insufficientFunds.action',
    actionRoute: '/subscription/payment-methods',
    severity: 'error',
    troubleshootingKeys: [
      'monetization:error.insufficientFunds.step1',
      'monetization:error.insufficientFunds.step2',
      'monetization:error.insufficientFunds.step3',
    ],
  },

  expired_card: {
    titleKey: 'monetization:error.expiredCard.title',
    descriptionKey: 'monetization:error.expiredCard.description',
    icon: Clock,
    iconName: 'expired-card',
    actionTextKey: 'monetization:error.expiredCard.action',
    actionRoute: '/subscription/payment-methods',
    severity: 'warning',
    troubleshootingKeys: [
      'monetization:error.expiredCard.step1',
      'monetization:error.expiredCard.step2',
      'monetization:error.expiredCard.step3',
    ],
  },

  network_error: {
    titleKey: 'monetization:error.networkError.title',
    descriptionKey: 'monetization:error.networkError.description',
    icon: Wifi,
    iconName: 'network-error',
    actionTextKey: 'monetization:error.networkError.action',
    actionRoute: '/subscription/checkout',
    severity: 'warning',
    troubleshootingKeys: [
      'monetization:error.networkError.step1',
      'monetization:error.networkError.step2',
      'monetization:error.networkError.step3',
      'monetization:error.networkError.step4',
    ],
  },

  three_d_secure_failed: {
    titleKey: 'monetization:error.threeDSecure.title',
    descriptionKey: 'monetization:error.threeDSecure.description',
    icon: Shield,
    iconName: 'three-d-secure-failed',
    actionTextKey: 'monetization:error.threeDSecure.action',
    actionRoute: '/subscription/checkout',
    severity: 'error',
    troubleshootingKeys: [
      'monetization:error.threeDSecure.step1',
      'monetization:error.threeDSecure.step2',
      'monetization:error.threeDSecure.step3',
      'monetization:error.threeDSecure.step4',
    ],
  },

  processing_error: {
    titleKey: 'monetization:error.processingError.title',
    descriptionKey: 'monetization:error.processingError.description',
    icon: AlertTriangle,
    iconName: 'processing-error',
    actionTextKey: 'monetization:error.processingError.action',
    actionRoute: '/subscription/checkout',
    severity: 'error',
    troubleshootingKeys: [
      'monetization:error.processingError.step1',
      'monetization:error.processingError.step2',
      'monetization:error.processingError.step3',
      'monetization:error.processingError.step4',
    ],
  },

  general: {
    titleKey: 'monetization:error.general.title',
    descriptionKey: 'monetization:error.general.description',
    icon: XCircle,
    iconName: 'general-error',
    actionTextKey: 'monetization:error.general.action',
    actionRoute: '/subscription/checkout',
    severity: 'error',
    troubleshootingKeys: [
      'monetization:error.general.step1',
      'monetization:error.general.step2',
      'monetization:error.general.step3',
      'monetization:error.general.step4',
    ],
  },
};

const SUPPORT_EMAIL = 'support@nestquest.com';
const SUPPORT_PHONE = '+1-555-NESTQUEST';

export default function ErrorScreen() {
  const { t } = useI18n();
  const theme = useTheme();
  const params = useLocalSearchParams<{ reason?: string }>();
  const errorType = (params.reason as string) || 'general';
  const errorInfo = ERROR_TYPES[errorType] || ERROR_TYPES.general;

  const getSeverityColor = (severity: ErrorInfo['severity']): string => {
    switch (severity) {
      case 'error':
        return theme.colors.error[600];
      case 'warning':
        return theme.colors.warning[600];
      case 'info':
        return theme.colors.info[600];
      default:
        return theme.colors.error[600];
    }
  };

  const getSeverityBg = (severity: ErrorInfo['severity']): string => {
    switch (severity) {
      case 'error':
        return theme.colors.error[50];
      case 'warning':
        return theme.colors.warning[50];
      case 'info':
        return theme.colors.info[50];
      default:
        return theme.colors.error[50];
    }
  };

  const handleEmailSupport = async () => {
    const subject = encodeURIComponent(t('monetization:error.support.emailSubject', 'Payment Issue'));
    const body = encodeURIComponent(
      t('monetization:error.support.emailBody', 'Error Type: {{type}}', { type: errorType })
    );
    const url = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          t('monetization:error.support.emailError', 'Cannot Open Email'),
          t('monetization:error.support.emailErrorDescription', 'Please email us at {{email}}', {
            email: SUPPORT_EMAIL,
          })
        );
      }
    } catch (error) {
      console.error('Error opening email:', error);
      Alert.alert(
        t('monetization:error.support.emailError', 'Cannot Open Email'),
        t('monetization:error.support.emailErrorDescription', 'Please email us at {{email}}', {
          email: SUPPORT_EMAIL,
        })
      );
    }
  };

  const handlePhoneSupport = async () => {
    const url = `tel:${SUPPORT_PHONE}`;

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          t('monetization:error.support.phoneError', 'Cannot Make Call'),
          t('monetization:error.support.phoneErrorDescription', 'Please call us at {{phone}}', {
            phone: SUPPORT_PHONE,
          })
        );
      }
    } catch (error) {
      console.error('Error opening phone:', error);
      Alert.alert(
        t('monetization:error.support.phoneError', 'Cannot Make Call'),
        t('monetization:error.support.phoneErrorDescription', 'Please call us at {{phone}}', {
          phone: SUPPORT_PHONE,
        })
      );
    }
  };

  const handleChatSupport = () => {
    // TODO: Implement live chat widget integration
    Alert.alert(
      t('monetization:error.support.chatTitle', 'Live Chat'),
      t('monetization:error.support.chatComingSoon', 'Live chat will be available soon. Please use email or phone support for now.')
    );
  };

  const handlePrimaryAction = () => {
    router.push(errorInfo.actionRoute as any);
  };

  const handleBackToPlans = () => {
    router.push('/subscription/plans');
  };

  const IconComponent = errorInfo.icon;
  const severityColor = getSeverityColor(errorInfo.severity);
  const severityBg = getSeverityBg(errorInfo.severity);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.white }}
      contentContainerStyle={{ flexGrow: 1 }}
      accessible={true}
      accessibilityLabel={t('monetization:error.screenLabel', 'Payment Error Screen')}
      accessibilityRole="main"
    >
      <VStack flex={1} space={6} px={4} py={6}>
        {/* Header - Back Button */}
        <Pressable
          onPress={handleBackToPlans}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('monetization:error.backToPlans', 'Back to Plans')}
          accessibilityHint={t('monetization:error.backToPlansHint', 'Returns to subscription plans screen')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <HStack alignItems="center" space={2}>
            <Icon
              as={ArrowLeft}
              size={5}
              color="gray.600"
            />
            <Text color="gray.600" fontSize="md">
              {t('monetization:error.backToPlans', 'Back to Plans')}
            </Text>
          </HStack>
        </Pressable>

        {/* Error Icon and Title */}
        <VStack space={4} alignItems="center" pt={4}>
          {/* Icon Circle */}
          <Box
            width={24}
            height={24}
            borderRadius="full"
            bg={severityColor}
            alignItems="center"
            justifyContent="center"
            accessible={true}
            accessibilityRole="image"
            accessibilityLabel={t(`monetization:error.iconLabel.${errorInfo.iconName}`, `${errorInfo.iconName} icon`)}
          >
            <Icon
              as={IconComponent}
              size={12}
              color="white"
            />
          </Box>

          {/* Title */}
          <VStack space={2} alignItems="center">
            <Text
              fontSize="3xl"
              fontWeight="bold"
              color="gray.900"
              textAlign="center"
              accessible={true}
              accessibilityRole="header"
            >
              {t('monetization:error.mainTitle', 'Payment Failed')}
            </Text>
            <Text
              fontSize="lg"
              color="gray.600"
              textAlign="center"
              accessible={true}
            >
              {t('monetization:error.mainSubtitle', 'We encountered an issue processing your payment')}
            </Text>
          </VStack>
        </VStack>

        {/* Error Details Card */}
        <Box
          bg={severityBg}
          borderWidth={2}
          borderColor={severityColor}
          borderRadius="lg"
          p={4}
          accessible={true}
          accessibilityRole="alert"
          accessibilityLabel={t(errorInfo.titleKey, errorInfo.titleKey)}
        >
          <HStack space={3} alignItems="flex-start">
            <Icon
              as={IconComponent}
              size={6}
              color={severityColor}
            />
            <VStack flex={1} space={1}>
              <Text
                fontSize="lg"
                fontWeight="bold"
                color={severityColor}
              >
                {t(errorInfo.titleKey, errorInfo.titleKey)}
              </Text>
              <Text
                fontSize="sm"
                color="gray.700"
              >
                {t(errorInfo.descriptionKey, errorInfo.descriptionKey)}
              </Text>
            </VStack>
          </HStack>
        </Box>

        {/* Troubleshooting Steps */}
        <Box
          bg="gray.50"
          borderWidth={1}
          borderColor="gray.200"
          borderRadius="lg"
          p={4}
          accessible={true}
          accessibilityRole="summary"
        >
          <HStack space={2} mb={3} alignItems="center">
            <Icon
              as={HelpCircle}
              size={5}
              color="gray.700"
            />
            <Text
              fontSize="lg"
              fontWeight="bold"
              color="gray.900"
            >
              {t('monetization:error.troubleshooting.title', 'How to Fix This')}
            </Text>
          </HStack>

          <Text fontSize="sm" color="gray.600" mb={4}>
            {t('monetization:error.troubleshooting.description', 'Here are some steps you can try to resolve this issue:')}
          </Text>

          <VStack space={3}>
            {errorInfo.troubleshootingKeys.map((stepKey, index) => (
              <HStack key={index} space={3} alignItems="flex-start">
                <Box
                  width={6}
                  height={6}
                  borderRadius="full"
                  bg="primary.500"
                  alignItems="center"
                  justifyContent="center"
                  accessible={true}
                  accessibilityLabel={t('monetization:error.troubleshooting.stepNumber', 'Step {{number}}', {
                    number: index + 1,
                  })}
                >
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color="white"
                  >
                    {index + 1}
                  </Text>
                </Box>
                <Text flex={1} fontSize="sm" color="gray.800">
                  {t(stepKey, stepKey)}
                </Text>
              </HStack>
            ))}
          </VStack>
        </Box>

        {/* Action Buttons */}
        <VStack space={3}>
          <Button
            onPress={handlePrimaryAction}
            bg="primary.500"
            _pressed={{ bg: 'primary.600' }}
            _hover={{ bg: 'primary.600' }}
            size="lg"
            leftIcon={
              <Icon
                as={RefreshCw}
                size={5}
                color="white"
              />
            }
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t(errorInfo.actionTextKey, errorInfo.actionTextKey)}
            accessibilityHint={t('monetization:error.primaryActionHint', 'Attempts to resolve the payment issue')}
          >
            <Text color="white" fontSize="md" fontWeight="semibold">
              {t(errorInfo.actionTextKey, errorInfo.actionTextKey)}
            </Text>
          </Button>

          <Button
            onPress={handleBackToPlans}
            variant="outline"
            borderColor="gray.300"
            size="lg"
            leftIcon={
              <Icon
                as={ArrowLeft}
                size={5}
                color="gray.600"
              />
            }
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('monetization:error.backToPlans', 'Back to Plans')}
            accessibilityHint={t('monetization:error.backToPlansHint', 'Returns to subscription plans screen')}
          >
            <Text color="gray.700" fontSize="md" fontWeight="semibold">
              {t('monetization:error.backToPlans', 'Back to Plans')}
            </Text>
          </Button>
        </VStack>

        {/* Support Options */}
        <Box
          bg="gray.50"
          borderWidth={1}
          borderColor="gray.200"
          borderRadius="lg"
          p={4}
          accessible={true}
          accessibilityRole="region"
          accessibilityLabel={t('monetization:error.support.title', 'Support Options')}
        >
          <HStack space={2} mb={3} alignItems="center">
            <Icon
              as={MessageCircle}
              size={5}
              color="gray.700"
            />
            <Text
              fontSize="lg"
              fontWeight="bold"
              color="gray.900"
            >
              {t('monetization:error.support.title', 'Need More Help?')}
            </Text>
          </HStack>

          <Text fontSize="sm" color="gray.600" mb={4}>
            {t('monetization:error.support.description', 'If you\'re still having trouble, our support team is here to help. We typically respond within 2 hours.')}
          </Text>

          <VStack space={3}>
            {/* Email Support */}
            <Pressable
              onPress={handleEmailSupport}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={t('monetization:error.support.email', 'Email Support')}
              accessibilityHint={t('monetization:error.support.emailHint', 'Opens email client to contact support')}
            >
              <Box bg="white" borderRadius="md" p={4} borderWidth={1} borderColor="gray.200">
                <VStack space={2} alignItems="center">
                  <Icon
                    as={Mail}
                    size={8}
                    color="primary.500"
                  />
                  <Text fontWeight="semibold" color="gray.900">
                    {t('monetization:error.support.email', 'Email Support')}
                  </Text>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('monetization:error.support.emailDescription', 'Get help via email within 2 hours')}
                  </Text>
                  <Button
                    variant="outline"
                    size="sm"
                    borderColor="gray.300"
                    leftIcon={
                      <Icon
                        as={Mail}
                        size={4}
                        color="gray.700"
                      />
                    }
                    onPress={handleEmailSupport}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={t('monetization:error.support.emailUs', 'Email Us')}
                  >
                    <Text color="gray.700" fontSize="sm">
                      {t('monetization:error.support.emailUs', 'Email Us')}
                    </Text>
                  </Button>
                </VStack>
              </Box>
            </Pressable>

            {/* Live Chat */}
            <Pressable
              onPress={handleChatSupport}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={t('monetization:error.support.liveChat', 'Live Chat')}
              accessibilityHint={t('monetization:error.support.liveChatHint', 'Opens live chat with support team')}
            >
              <Box bg="white" borderRadius="md" p={4} borderWidth={1} borderColor="gray.200">
                <VStack space={2} alignItems="center">
                  <Icon
                    as={MessageCircle}
                    size={8}
                    color="primary.500"
                  />
                  <Text fontWeight="semibold" color="gray.900">
                    {t('monetization:error.support.liveChat', 'Live Chat')}
                  </Text>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('monetization:error.support.liveChatDescription', 'Chat with us in real-time')}
                  </Text>
                  <Button
                    variant="outline"
                    size="sm"
                    borderColor="gray.300"
                    leftIcon={
                      <Icon
                        as={MessageCircle}
                        size={4}
                        color="gray.700"
                      />
                    }
                    onPress={handleChatSupport}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={t('monetization:error.support.startChat', 'Start Chat')}
                  >
                    <Text color="gray.700" fontSize="sm">
                      {t('monetization:error.support.startChat', 'Start Chat')}
                    </Text>
                  </Button>
                </VStack>
              </Box>
            </Pressable>

            {/* Phone Support */}
            <Pressable
              onPress={handlePhoneSupport}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={t('monetization:error.support.phone', 'Phone Support')}
              accessibilityHint={t('monetization:error.support.phoneHint', 'Opens phone dialer to call support')}
            >
              <Box bg="white" borderRadius="md" p={4} borderWidth={1} borderColor="gray.200">
                <VStack space={2} alignItems="center">
                  <Icon
                    as={Phone}
                    size={8}
                    color="primary.500"
                  />
                  <Text fontWeight="semibold" color="gray.900">
                    {t('monetization:error.support.phone', 'Phone Support')}
                  </Text>
                  <Text fontSize="xs" color="gray.600" textAlign="center">
                    {t('monetization:error.support.phoneDescription', 'Call us for immediate assistance')}
                  </Text>
                  <Button
                    variant="outline"
                    size="sm"
                    borderColor="gray.300"
                    leftIcon={
                      <Icon
                        as={Phone}
                        size={4}
                        color="gray.700"
                      />
                    }
                    onPress={handlePhoneSupport}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={t('monetization:error.support.callNow', 'Call Now')}
                  >
                    <Text color="gray.700" fontSize="sm">
                      {t('monetization:error.support.callNow', 'Call Now')}
                    </Text>
                  </Button>
                </VStack>
              </Box>
            </Pressable>
          </VStack>
        </Box>

        {/* Common Issues */}
        <Box
          bg="gray.50"
          borderWidth={1}
          borderColor="gray.200"
          borderRadius="lg"
          p={4}
          accessible={true}
          accessibilityRole="region"
          accessibilityLabel={t('monetization:error.commonIssues.title', 'Common Payment Issues')}
        >
          <Text
            fontSize="lg"
            fontWeight="bold"
            color="gray.900"
            mb={4}
          >
            {t('monetization:error.commonIssues.title', 'Common Payment Issues')}
          </Text>

          <VStack space={4}>
            <VStack space={1}>
              <Text fontWeight="semibold" color="gray.900">
                {t('monetization:error.commonIssues.cardDeclined', 'Card Declined by Bank')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('monetization:error.commonIssues.cardDeclinedDescription', 'Contact your bank to authorize online payments or international transactions.')}
              </Text>
            </VStack>

            <VStack space={1}>
              <Text fontWeight="semibold" color="gray.900">
                {t('monetization:error.commonIssues.incorrectDetails', 'Incorrect Card Details')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('monetization:error.commonIssues.incorrectDetailsDescription', 'Double-check your card number, expiry date, and CVV code.')}
              </Text>
            </VStack>

            <VStack space={1}>
              <Text fontWeight="semibold" color="gray.900">
                {t('monetization:error.commonIssues.browserIssues', 'Browser Issues')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('monetization:error.commonIssues.browserIssuesDescription', 'Clear your app cache or restart the app if experiencing issues.')}
              </Text>
            </VStack>

            <VStack space={1}>
              <Text fontWeight="semibold" color="gray.900">
                {t('monetization:error.commonIssues.networkConnection', 'Network Connection')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('monetization:error.commonIssues.networkConnectionDescription', 'Ensure you have a stable internet connection during payment.')}
              </Text>
            </VStack>
          </VStack>
        </Box>

        {/* Security Reassurance */}
        <Box
          bg="blue.50"
          borderWidth={1}
          borderColor="blue.200"
          borderRadius="lg"
          borderStyle="dashed"
          p={4}
          accessible={true}
          accessibilityRole="note"
          accessibilityLabel={t('monetization:error.security.title', 'Security Notice')}
        >
          <HStack space={3} alignItems="flex-start">
            <Icon
              as={Shield}
              size={5}
              color="blue.600"
            />
            <VStack flex={1} space={1}>
              <Text fontWeight="semibold" color="blue.900">
                {t('monetization:error.security.title', 'Your Payment Information is Safe')}
              </Text>
              <Text fontSize="sm" color="blue.800">
                {t('monetization:error.security.description', 'Even though your payment failed, your card information remains secure. We use bank-level encryption and never store your payment details.')}
              </Text>
            </VStack>
          </HStack>
        </Box>
      </VStack>
    </ScrollView>
  );
}
