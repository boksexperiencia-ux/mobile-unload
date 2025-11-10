/**
 * RenewalsCalendarScreen.tsx
 *
 * Migrated from: src/pages/RenewalsCalendar.tsx
 * Feature: renewal
 *
 * Simplified React Native version. Full implementation needed.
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
  Center,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

export default function RenewalsCalendarScreen() {
  const { t } = useI18n();

  return (
    <ScrollView>
      <VStack space={4} p={4}>
        <Heading size="xl">{t('renewal:calendar.title', 'Renewals Calendar')}</Heading>
        <Text color="gray.600">
          {t('renewal:calendar.description', 'Track and manage subscription renewals')}
        </Text>

        <Center py={8}>
          <Icon as={Ionicons} name="calendar-outline" size="4xl" color="primary.500" mb={4} />
          <Text textAlign="center" color="gray.500">
            {t('renewal:calendar.comingSoon', 'Full implementation coming soon')}
          </Text>
          <Button mt={4} onPress={() => router.back()}>
            {t('common:buttons.goBack', 'Go Back')}
          </Button>
        </Center>
      </VStack>
    </ScrollView>
  );
}
