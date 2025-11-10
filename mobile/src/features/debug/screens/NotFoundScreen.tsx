/**
 * NotFoundScreen.tsx
 *
 * Production-ready 404 Not Found screen for handling invalid routes.
 *
 * Features:
 * - Complete i18n integration
 * - Mobile-optimized layout
 * - Beautiful gradient background
 * - Accessible with proper ARIA labels
 * - Type-safe with strict TypeScript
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
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

/**
 * NotFoundScreen Component
 *
 * Displays a user-friendly 404 page when users navigate to an invalid route.
 * Provides options to return home or search for what they're looking for.
 */
const NotFoundScreen: React.FC = () => {
  const { t } = useI18n();
  const params = useLocalSearchParams();

  // Log the attempted route for debugging
  React.useEffect(() => {
    console.warn('[NotFound] User attempted to access non-existent route:', params);
  }, [params]);

  /**
   * Navigates back to home screen
   */
  const handleGoHome = () => {
    router.replace('/');
  };

  /**
   * Navigates back to previous screen
   */
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <Box flex={1}>
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <VStack space={6} alignItems="center">
            {/* 404 Icon */}
            <Box
              bg="rgba(255,255,255,0.2)"
              rounded="full"
              p={8}
              shadow={4}
            >
              <Icon
                as={Ionicons}
                name="help-circle-outline"
                size="6xl"
                color="white"
              />
            </Box>

            {/* Main Card */}
            <Box
              bg="white"
              rounded="2xl"
              shadow={6}
              p={6}
              w="full"
              maxW="md"
            >
              <VStack space={4} alignItems="center">
                {/* 404 Title */}
                <Heading size="3xl" color="purple.600" textAlign="center">
                  404
                </Heading>

                {/* Title */}
                <Heading size="xl" color="gray.800" textAlign="center">
                  {t('debug:notFound.title', 'Page Not Found')}
                </Heading>

                {/* Description */}
                <Text fontSize="md" color="gray.600" textAlign="center">
                  {t(
                    'debug:notFound.description',
                    "We couldn't find the page you're looking for. It might have been moved or doesn't exist."
                  )}
                </Text>

                {/* Action Buttons */}
                <VStack space={3} mt={4} w="full">
                  {/* Go Home Button */}
                  <Button
                    onPress={handleGoHome}
                    bg="purple.500"
                    _pressed={{ bg: 'purple.600' }}
                    leftIcon={<Icon as={Ionicons} name="home" size="sm" color="white" />}
                    size="lg"
                    accessibilityLabel={t('debug:notFound.goHome', 'Go to Home')}
                  >
                    {t('debug:notFound.goHome', 'Go to Home')}
                  </Button>

                  {/* Go Back Button */}
                  <Button
                    onPress={handleGoBack}
                    variant="outline"
                    borderColor="gray.300"
                    _text={{ color: 'gray.700' }}
                    leftIcon={<Icon as={Ionicons} name="arrow-back" size="sm" color="gray.700" />}
                    size="lg"
                    accessibilityLabel={t('debug:notFound.goBack', 'Go Back')}
                  >
                    {t('debug:notFound.goBack', 'Go Back')}
                  </Button>
                </VStack>
              </VStack>
            </Box>

            {/* Helpful Suggestions */}
            <Box
              bg="rgba(255,255,255,0.1)"
              rounded="xl"
              p={4}
              w="full"
              maxW="md"
            >
              <VStack space={2}>
                <Text color="white" fontSize="sm" fontWeight="bold">
                  {t('debug:notFound.suggestionsTitle', 'Suggestions:')}
                </Text>
                <VStack space={1}>
                  <Text color="white" fontSize="xs">
                    • {t('debug:notFound.suggestion1', 'Check the URL for typos')}
                  </Text>
                  <Text color="white" fontSize="xs">
                    • {t('debug:notFound.suggestion2', 'Use the navigation menu to find what you need')}
                  </Text>
                  <Text color="white" fontSize="xs">
                    • {t('debug:notFound.suggestion3', 'Return to the home page and start over')}
                  </Text>
                </VStack>
              </VStack>
            </Box>
          </VStack>
        </ScrollView>
      </LinearGradient>
    </Box>
  );
};

export default NotFoundScreen;
