/**
 * ThemeTestScreen.tsx
 *
 * Migrated from: src/pages/ThemeTest.tsx
 * Feature: debug
 *
 * A simplified React Native version for theme testing.
 * Provides a quick overview of theme colors and components.
 */

import React from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Badge,
  Icon,
  Center,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

export default function ThemeTest() {
  const { t } = useI18n();

  return (
    <ScrollView>
      <VStack space={6} p={4}>
        {/* Header */}
        <Center>
          <Heading size="xl">{t('debug:themeTest.title', 'Theme Test')}</Heading>
          <Text color="gray.600">
            {t('debug:themeTest.description', 'Verify theme colors and styling')}
          </Text>
        </Center>

        <Divider />

        {/* Color Palette */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themeTest.colorPalette', 'Color Palette')}</Heading>
          <VStack space={2}>
            <HStack space={2} alignItems="center">
              <Box w="40px" h="40px" bg="primary.500" borderRadius="md" />
              <Text>{t('debug:themeTest.primary', 'Primary')}</Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <Box w="40px" h="40px" bg="secondary.500" borderRadius="md" />
              <Text>{t('debug:themeTest.secondary', 'Secondary')}</Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <Box w="40px" h="40px" bg="success.500" borderRadius="md" />
              <Text>{t('debug:themeTest.success', 'Success')}</Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <Box w="40px" h="40px" bg="warning.500" borderRadius="md" />
              <Text>{t('debug:themeTest.warning', 'Warning')}</Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <Box w="40px" h="40px" bg="error.500" borderRadius="md" />
              <Text>{t('debug:themeTest.error', 'Error')}</Text>
            </HStack>
            <HStack space={2} alignItems="center">
              <Box w="40px" h="40px" bg="info.500" borderRadius="md" />
              <Text>{t('debug:themeTest.info', 'Info')}</Text>
            </HStack>
          </VStack>
        </VStack>

        <Divider />

        {/* Buttons Test */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themeTest.buttons', 'Buttons')}</Heading>
          <VStack space={2}>
            <Button colorScheme="primary">{t('debug:themeTest.primaryButton', 'Primary Button')}</Button>
            <Button colorScheme="secondary">{t('debug:themeTest.secondaryButton', 'Secondary Button')}</Button>
            <Button colorScheme="success">{t('debug:themeTest.successButton', 'Success Button')}</Button>
            <Button colorScheme="warning">{t('debug:themeTest.warningButton', 'Warning Button')}</Button>
            <Button colorScheme="error">{t('debug:themeTest.errorButton', 'Error Button')}</Button>
          </VStack>
        </VStack>

        <Divider />

        {/* Badges Test */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themeTest.badges', 'Badges')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Badge colorScheme="primary">{t('debug:themeTest.primary', 'Primary')}</Badge>
            <Badge colorScheme="secondary">{t('debug:themeTest.secondary', 'Secondary')}</Badge>
            <Badge colorScheme="success">{t('debug:themeTest.success', 'Success')}</Badge>
            <Badge colorScheme="warning">{t('debug:themeTest.warning', 'Warning')}</Badge>
            <Badge colorScheme="error">{t('debug:themeTest.error', 'Error')}</Badge>
            <Badge colorScheme="info">{t('debug:themeTest.info', 'Info')}</Badge>
          </HStack>
        </VStack>

        <Divider />

        {/* Icons Test */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themeTest.icons', 'Icons')}</Heading>
          <HStack space={4} flexWrap="wrap">
            <Icon as={Ionicons} name="home" size="xl" color="primary.500" />
            <Icon as={Ionicons} name="person" size="xl" color="secondary.500" />
            <Icon as={Ionicons} name="checkmark-circle" size="xl" color="success.500" />
            <Icon as={Ionicons} name="warning" size="xl" color="warning.500" />
            <Icon as={Ionicons} name="close-circle" size="xl" color="error.500" />
            <Icon as={Ionicons} name="information-circle" size="xl" color="info.500" />
          </HStack>
        </VStack>

        <Divider />

        {/* Card Test */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themeTest.cards', 'Cards')}</Heading>
          <Box bg="white" p={4} borderRadius="lg" shadow={2}>
            <VStack space={2}>
              <Heading size="sm">{t('debug:themeTest.cardTitle', 'Sample Card')}</Heading>
              <Text>{t('debug:themeTest.cardContent', 'This is a test card with standard styling.')}</Text>
            </VStack>
          </Box>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
