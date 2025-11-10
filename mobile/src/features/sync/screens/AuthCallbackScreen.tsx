/**
 * AuthGoogleCalendarCallbackScreen.tsx
 *
 * Migrated from: src/pages/AuthGoogleCalendarCallback.tsx
 * Feature: sync
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import React, { useState, useEffect } from 'react';
import { VStack, Text, Icon, Spinner, Center } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router, useRoute } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// TODO: Import the actual exchange function when available
// import { exchangeAuthorizationCode } from '@/services/calendar';

export default function AuthGoogleCalendarCallback() {
  const { t } = useI18n();
  const route = useRoute();
  const params = route.params;
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const code = params.code as string;
    const error = params.error as string;

    if (error) {
      setStatus('error');
      setTimeout(() => router.push('/settings'), 2000);
      return;
    }

    if (!code) {
      setStatus('error');
      setTimeout(() => router.push('/settings'), 2000);
      return;
    }

    const doExchange = async () => {
      try {
        // TODO: Implement OAuth callback handling for React Native
        // In React Native, we need to handle the deep link callback differently
        // const auth = await exchangeAuthorizationCode(code);

        // For now, just simulate success
        console.log('Handling OAuth callback with code:', code);
        setStatus('success');
        setTimeout(() => router.push('/settings'), 1200);
      } catch (err) {
        console.error('Auth exchange error:', err);
        setStatus('error');
        setTimeout(() => router.push('/settings'), 2000);
      }
    };

    doExchange();
  }, [params.code, params.error]);

  return (
    <Center flex={1} p={6}>
      <VStack space={4} alignItems="center">
        {status === 'loading' && (
          <>
            <Spinner size="lg" />
            <Text>{t('sync:connectingGoogleCalendar', 'Connecting with Google Calendar...')}</Text>
          </>
        )}
        {status === 'success' && (
          <>
            <Icon as={Ionicons} name="checkmark-circle" size="xl" color="success.500" />
            <Text>{t('sync:connectionSuccess', 'Connection successful. Redirecting...')}</Text>
          </>
        )}
        {status === 'error' && (
          <>
            <Icon as={Ionicons} name="close-circle" size="xl" color="error.500" />
            <Text>{t('sync:connectionError', 'Error connecting with Google Calendar. Redirecting to settings...')}</Text>
          </>
        )}
      </VStack>
    </Center>
  );
}
