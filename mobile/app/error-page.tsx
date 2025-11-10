/**
 * ErrorPage.tsx
 *
 * Root-level error page component for handling critical application errors.
 * Can be used as a fallback UI when the app encounters unrecoverable errors.
 *
 * Features:
 * - Production-ready error display
 * - i18n support
 * - Mobile-optimized layout
 * - Beautiful gradient background
 * - Multiple action options (retry, go home, report)
 * - Accessible with proper ARIA labels
 */

import React from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
  Icon,
  HStack,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface ErrorPageProps {
  error?: Error | null;
  errorInfo?: string;
  onRetry?: () => void;
  showDetails?: boolean;
}

/**
 * ErrorPage Component
 *
 * Displays a user-friendly error page with options to retry, go home, or report the issue.
 * This component is designed to be used as a root-level error handler.
 */
const ErrorPage: React.FC<ErrorPageProps> = ({
  error,
  errorInfo,
  onRetry,
  showDetails = __DEV__,
}) => {
  const { t } = useI18n();

  /**
   * Handles retry action
   */
  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      // Default: reload the app by navigating to root
      router.replace('/');
    }
  };

  /**
   * Navigates to home screen
   */
  const handleGoHome = () => {
    router.replace('/');
  };

  /**
   * Opens email to report the error
   */
  const handleReportError = () => {
    // In a real app, this would open a bug report form or email
    console.log('[ErrorPage] Report error:', error);
    // You could use Linking.openURL(`mailto:support@nestquest.com?subject=App Error`)
  };

  return (
    <Box flex={1}>
      <LinearGradient
        colors={['#EF4444', '#DC2626', '#B91C1C']}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <VStack space={6} alignItems="center">
            {/* Error Icon */}
            <Box
              bg="rgba(255,255,255,0.2)"
              rounded="full"
              p={6}
              shadow={4}
            >
              <Icon
                as={Ionicons}
                name="alert-circle-outline"
                size="6xl"
                color="white"
              />
            </Box>

            {/* Error Message Card */}
            <Box
              bg="white"
              rounded="2xl"
              shadow={6}
              p={6}
              w="full"
              maxW="md"
            >
              <VStack space={4}>
                {/* Title */}
                <Heading size="xl" color="red.600" textAlign="center">
                  {t('errors:page.title', 'Oops! Something Went Wrong')}
                </Heading>

                {/* Description */}
                <Text fontSize="md" color="gray.600" textAlign="center">
                  {t(
                    'errors:page.description',
                    "We're sorry, but something unexpected happened. Don't worry, your data is safe."
                  )}
                </Text>

                <Divider my={2} />

                {/* Error Details (Development Only) */}
                {showDetails && error && (
                  <VStack space={2} bg="gray.100" p={3} rounded="lg">
                    <Text fontSize="xs" color="gray.700" fontWeight="bold">
                      {t('errors:page.errorDetails', 'Error Details:')}
                    </Text>
                    <Text fontSize="xs" color="gray.600" fontFamily="mono">
                      {error.message}
                    </Text>
                    {error.stack && (
                      <Box maxH={100}>
                        <ScrollView>
                          <Text fontSize="xs" color="gray.500" fontFamily="mono">
                            {error.stack}
                          </Text>
                        </ScrollView>
                      </Box>
                    )}
                    {errorInfo && (
                      <Text fontSize="xs" color="gray.500" fontFamily="mono" mt={2}>
                        {errorInfo}
                      </Text>
                    )}
                  </VStack>
                )}

                {/* Action Buttons */}
                <VStack space={3} mt={2}>
                  {/* Retry Button */}
                  <Button
                    onPress={handleRetry}
                    bg="blue.500"
                    _pressed={{ bg: 'blue.600' }}
                    leftIcon={<Icon as={Ionicons} name="refresh" size="sm" color="white" />}
                    size="lg"
                    accessibilityLabel={t('errors:page.retry', 'Try Again')}
                  >
                    {t('errors:page.retry', 'Try Again')}
                  </Button>

                  {/* Go Home Button */}
                  <Button
                    onPress={handleGoHome}
                    variant="outline"
                    borderColor="gray.300"
                    _text={{ color: 'gray.700' }}
                    leftIcon={<Icon as={Ionicons} name="home" size="sm" color="gray.700" />}
                    size="lg"
                    accessibilityLabel={t('errors:page.goHome', 'Go to Home')}
                  >
                    {t('errors:page.goHome', 'Go to Home')}
                  </Button>

                  {/* Report Error Button */}
                  <Button
                    onPress={handleReportError}
                    variant="ghost"
                    _text={{ color: 'gray.500', fontSize: 'sm' }}
                    leftIcon={<Icon as={Ionicons} name="mail" size="sm" color="gray.500" />}
                    accessibilityLabel={t('errors:page.report', 'Report this issue')}
                  >
                    {t('errors:page.report', 'Report this issue')}
                  </Button>
                </VStack>
              </VStack>
            </Box>

            {/* Helpful Tips */}
            <Box
              bg="rgba(255,255,255,0.1)"
              rounded="xl"
              p={4}
              w="full"
              maxW="md"
            >
              <VStack space={3}>
                <HStack alignItems="center" space={2}>
                  <Icon as={Ionicons} name="bulb" size="sm" color="white" />
                  <Text color="white" fontSize="sm" fontWeight="bold">
                    {t('errors:page.tipsTitle', 'Helpful Tips:')}
                  </Text>
                </HStack>

                <VStack space={2} pl={6}>
                  <Text color="white" fontSize="xs">
                    • {t('errors:page.tip1', 'Check your internet connection')}
                  </Text>
                  <Text color="white" fontSize="xs">
                    • {t('errors:page.tip2', 'Make sure the app is up to date')}
                  </Text>
                  <Text color="white" fontSize="xs">
                    • {t('errors:page.tip3', 'Try closing and reopening the app')}
                  </Text>
                  <Text color="white" fontSize="xs">
                    • {t('errors:page.tip4', 'Contact support if the problem persists')}
                  </Text>
                </VStack>
              </VStack>
            </Box>

            {/* App Info (Development Only) */}
            {__DEV__ && (
              <Text color="white" fontSize="xs" opacity={0.6} textAlign="center">
                {t('errors:page.devMode', 'Development Mode - Error details are visible')}
              </Text>
            )}
          </VStack>
        </ScrollView>
      </LinearGradient>
    </Box>
  );
};

export default ErrorPage;
