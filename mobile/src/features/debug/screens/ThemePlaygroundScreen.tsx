/**
 * ThemePlaygroundScreen.tsx
 *
 * Migrated from: src/pages/ThemePlayground.tsx
 * Feature: debug
 *
 * A simplified React Native version of the theme playground.
 * Displays theme tokens and sample components for testing.
 */

import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Badge,
  Progress,
  Switch,
  Input,
  FormControl,
  Divider,
} from 'native-base';
import { useI18n } from '@/i18n/hooks';

export default function ThemePlayground() {
  const { t } = useI18n();
  const [progress, setProgress] = useState(65);
  const [isEnabled, setIsEnabled] = useState(false);

  return (
    <ScrollView>
      <VStack space={6} p={4}>
        {/* Header */}
        <VStack space={2}>
          <Heading size="xl">{t('debug:themePlayground.title', 'Theme Playground')}</Heading>
          <Text color="gray.600">
            {t('debug:themePlayground.description', 'Test and explore theme tokens and components')}
          </Text>
        </VStack>

        <Divider />

        {/* Colors Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themePlayground.colors', 'Color Tokens')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Box w="60px" h="60px" bg="primary.500" borderRadius="md" />
            <Box w="60px" h="60px" bg="secondary.500" borderRadius="md" />
            <Box w="60px" h="60px" bg="success.500" borderRadius="md" />
            <Box w="60px" h="60px" bg="warning.500" borderRadius="md" />
            <Box w="60px" h="60px" bg="error.500" borderRadius="md" />
            <Box w="60px" h="60px" bg="info.500" borderRadius="md" />
          </HStack>
        </VStack>

        <Divider />

        {/* Status Components */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themePlayground.statusComponents', 'Status Components')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Badge colorScheme="success">{t('debug:themePlayground.success', 'Success')}</Badge>
            <Badge colorScheme="warning">{t('debug:themePlayground.warning', 'Warning')}</Badge>
            <Badge colorScheme="error">{t('debug:themePlayground.error', 'Error')}</Badge>
            <Badge colorScheme="info">{t('debug:themePlayground.info', 'Info')}</Badge>
          </HStack>
        </VStack>

        <Divider />

        {/* Interactive Components */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themePlayground.interactive', 'Interactive Components')}</Heading>

          <VStack space={2}>
            <Text fontSize="sm" fontWeight="bold">
              {t('debug:themePlayground.progressLabel', 'Progress Bar')} ({progress}%)
            </Text>
            <Progress value={progress} colorScheme="primary" />
            <HStack space={2}>
              <Button size="sm" onPress={() => setProgress(Math.max(0, progress - 10))}>
                {t('common:buttons.decrease', 'Decrease')}
              </Button>
              <Button size="sm" onPress={() => setProgress(Math.min(100, progress + 10))}>
                {t('common:buttons.increase', 'Increase')}
              </Button>
            </HStack>
          </VStack>

          <VStack space={2}>
            <Text fontSize="sm" fontWeight="bold">
              {t('debug:themePlayground.switchLabel', 'Switch')}
            </Text>
            <HStack space={2} alignItems="center">
              <Switch
                size="md"
                isChecked={isEnabled}
                onToggle={() => setIsEnabled(!isEnabled)}
              />
              <Text>{isEnabled ? t('common:on', 'On') : t('common:off', 'Off')}</Text>
            </HStack>
          </VStack>

          <FormControl>
            <FormControl.Label>{t('debug:themePlayground.inputLabel', 'Input Field')}</FormControl.Label>
            <Input placeholder={t('debug:themePlayground.inputPlaceholder', 'Type something...')} />
          </FormControl>
        </VStack>

        <Divider />

        {/* Buttons */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themePlayground.buttons', 'Button Variants')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Button variant="solid">{t('debug:themePlayground.solid', 'Solid')}</Button>
            <Button variant="outline">{t('debug:themePlayground.outline', 'Outline')}</Button>
            <Button variant="ghost">{t('debug:themePlayground.ghost', 'Ghost')}</Button>
            <Button variant="link">{t('debug:themePlayground.link', 'Link')}</Button>
          </HStack>
        </VStack>

        <Divider />

        {/* Typography */}
        <VStack space={3}>
          <Heading size="md">{t('debug:themePlayground.typography', 'Typography')}</Heading>
          <Heading size="2xl">{t('debug:themePlayground.heading2xl', 'Heading 2XL')}</Heading>
          <Heading size="xl">{t('debug:themePlayground.headingXl', 'Heading XL')}</Heading>
          <Heading size="lg">{t('debug:themePlayground.headingLg', 'Heading LG')}</Heading>
          <Heading size="md">{t('debug:themePlayground.headingMd', 'Heading MD')}</Heading>
          <Text fontSize="lg">{t('debug:themePlayground.textLg', 'Body Text LG')}</Text>
          <Text fontSize="md">{t('debug:themePlayground.textMd', 'Body Text MD')}</Text>
          <Text fontSize="sm">{t('debug:themePlayground.textSm', 'Body Text SM')}</Text>
          <Text fontSize="xs" color="gray.500">
            {t('debug:themePlayground.textXs', 'Body Text XS / Caption')}
          </Text>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
