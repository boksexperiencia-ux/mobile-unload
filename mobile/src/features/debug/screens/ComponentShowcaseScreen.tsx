/**
 * ComponentShowcaseScreen.tsx
 *
 * Migrated from: src/pages/ComponentShowcase.tsx
 * Feature: debug
 *
 * A simplified React Native version of the component showcase.
 * Displays a basic overview of available components for testing purposes.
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
  Icon,
  Badge,
  Progress,
  Center,
  Divider,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

export default function ComponentShowcase() {
  const { t } = useI18n();

  return (
    <ScrollView>
      <VStack space={6} p={4}>
        {/* Header */}
        <VStack space={2}>
          <Heading size="xl">{t('debug:componentShowcase.title', 'Component Showcase')}</Heading>
          <Text color="gray.600">
            {t('debug:componentShowcase.description', 'Complete design system showcase with interactive examples')}
          </Text>
        </VStack>

        <Divider />

        {/* Buttons Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.buttons', 'Buttons')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Button size="sm">{t('common:buttons.small', 'Small')}</Button>
            <Button size="md">{t('common:buttons.medium', 'Medium')}</Button>
            <Button size="lg">{t('common:buttons.large', 'Large')}</Button>
          </HStack>
          <HStack space={2} flexWrap="wrap">
            <Button variant="solid">{t('debug:componentShowcase.solid', 'Solid')}</Button>
            <Button variant="outline">{t('debug:componentShowcase.outline', 'Outline')}</Button>
            <Button variant="ghost">{t('debug:componentShowcase.ghost', 'Ghost')}</Button>
            <Button isDisabled>{t('debug:componentShowcase.disabled', 'Disabled')}</Button>
          </HStack>
        </VStack>

        <Divider />

        {/* Icons Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.icons', 'Icons')}</Heading>
          <HStack space={4} flexWrap="wrap">
            <Icon as={Ionicons} name="home" size="lg" />
            <Icon as={Ionicons} name="person" size="lg" />
            <Icon as={Ionicons} name="settings" size="lg" />
            <Icon as={Ionicons} name="star" size="lg" />
            <Icon as={Ionicons} name="heart" size="lg" />
          </HStack>
        </VStack>

        <Divider />

        {/* Badges Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.badges', 'Badges')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Badge colorScheme="success">{t('debug:componentShowcase.success', 'Success')}</Badge>
            <Badge colorScheme="warning">{t('debug:componentShowcase.warning', 'Warning')}</Badge>
            <Badge colorScheme="error">{t('debug:componentShowcase.error', 'Error')}</Badge>
            <Badge colorScheme="info">{t('debug:componentShowcase.info', 'Info')}</Badge>
          </HStack>
        </VStack>

        <Divider />

        {/* Progress Bars Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.progress', 'Progress Bars')}</Heading>
          <VStack space={2}>
            <Progress value={25} colorScheme="blue" />
            <Progress value={50} colorScheme="green" />
            <Progress value={75} colorScheme="orange" />
            <Progress value={100} colorScheme="success" />
          </VStack>
        </VStack>

        <Divider />

        {/* Text Styles Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.typography', 'Typography')}</Heading>
          <Heading size="xl">{t('debug:componentShowcase.heading1', 'Heading 1')}</Heading>
          <Heading size="lg">{t('debug:componentShowcase.heading2', 'Heading 2')}</Heading>
          <Heading size="md">{t('debug:componentShowcase.heading3', 'Heading 3')}</Heading>
          <Text fontSize="lg">{t('debug:componentShowcase.bodyLarge', 'Body Text Large')}</Text>
          <Text fontSize="md">{t('debug:componentShowcase.bodyMedium', 'Body Text Medium')}</Text>
          <Text fontSize="sm">{t('debug:componentShowcase.bodySmall', 'Body Text Small')}</Text>
          <Text fontSize="xs" color="gray.600">
            {t('debug:componentShowcase.caption', 'Caption Text')}
          </Text>
        </VStack>

        <Divider />

        {/* Color Swatches Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.colors', 'Color Palette')}</Heading>
          <HStack space={2} flexWrap="wrap">
            <Box w="50px" h="50px" bg="primary.500" borderRadius="md" />
            <Box w="50px" h="50px" bg="secondary.500" borderRadius="md" />
            <Box w="50px" h="50px" bg="success.500" borderRadius="md" />
            <Box w="50px" h="50px" bg="warning.500" borderRadius="md" />
            <Box w="50px" h="50px" bg="error.500" borderRadius="md" />
            <Box w="50px" h="50px" bg="info.500" borderRadius="md" />
          </HStack>
        </VStack>

        <Divider />

        {/* Cards Section */}
        <VStack space={3}>
          <Heading size="md">{t('debug:componentShowcase.cards', 'Cards')}</Heading>
          <Box bg="white" p={4} borderRadius="lg" shadow={2}>
            <VStack space={2}>
              <Heading size="sm">{t('debug:componentShowcase.cardTitle', 'Card Title')}</Heading>
              <Text>
                {t('debug:componentShowcase.cardContent', 'This is a sample card with shadow and rounded corners.')}
              </Text>
            </VStack>
          </Box>
        </VStack>

        {/* Footer */}
        <Center mt={4} mb={8}>
          <Text fontSize="sm" color="gray.500">
            {t('debug:componentShowcase.footer', 'All components are responsive and accessible')}
          </Text>
        </Center>
      </VStack>
    </ScrollView>
  );
}
