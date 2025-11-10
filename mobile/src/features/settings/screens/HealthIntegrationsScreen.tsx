/**
 * HealthIntegrationsScreen.tsx
 *
 * Migrated from: src/pages/Settings/HealthIntegrations.tsx
 * Feature: settings
 *
 * Health integrations management screen allowing users to configure health data sync,
 * manage health modules (records, medications, birthdays), and view privacy settings.
 */

import React, { useState } from 'react';
import { ScrollView, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Switch,
  Select,
  Icon,
  Pressable,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface HealthIntegrationsScreenProps {
  onChanges?: () => void;
}

interface HealthModule {
  id: 'healthRecords' | 'medications' | 'birthdays';
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
}

export default function HealthIntegrationsScreen({ onChanges }: HealthIntegrationsScreenProps) {
  const { t } = useI18n();

  const [healthRecords, setHealthRecords] = useState(false);
  const [medications, setMedications] = useState(false);
  const [birthdays, setBirthdays] = useState(true);
  const [syncInterval, setSyncInterval] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const healthModules: Array<HealthModule & {
    enabled: boolean;
    onChange: (value: boolean) => void;
  }> = [
    {
      id: 'healthRecords',
      icon: 'heart',
      iconColor: 'red.500',
      enabled: healthRecords,
      onChange: setHealthRecords,
    },
    {
      id: 'medications',
      icon: 'medical',
      iconColor: 'purple.500',
      enabled: medications,
      onChange: setMedications,
    },
    {
      id: 'birthdays',
      icon: 'gift',
      iconColor: 'pink.500',
      enabled: birthdays,
      onChange: setBirthdays,
    },
  ];

  const handleToggle = (module: typeof healthModules[0]) => {
    module.onChange(!module.enabled);
    onChanges?.();
  };

  const platforms = [
    { id: 'appleHealth', icon: 'logo-apple', color: 'gray.800' },
    { id: 'googleFit', icon: 'logo-google', color: 'blue.500' },
    { id: 'fitbit', icon: 'fitness', color: 'teal.500' },
    { id: 'ouraRing', icon: 'radio-button-on', color: 'gray.700' },
    { id: 'garmin', icon: 'location', color: 'blue.700' },
    { id: 'manualEntry', icon: 'create', color: 'gray.600' },
  ] as const;

  return (
    <ScrollView>
      <VStack space={6} p={4}>
        {/* Header */}
        <Box bg="white" rounded="lg" shadow={2} p={4}>
          <HStack space={2} alignItems="center" mb={2}>
            <Icon as={Ionicons} name="fitness" size="lg" color="primary.500" />
            <Heading size="md">{t('settings:healthIntegrations.title')}</Heading>
          </HStack>
          <Text color="gray.600">{t('settings:healthIntegrations.subtitle')}</Text>
        </Box>

        {/* Health Modules */}
        {healthModules.map((module) => {
          const fields = [
            t(`settings:healthIntegrations.modules.${module.id}.fields.appointments`,
              t(`settings:healthIntegrations.modules.${module.id}.fields.name`, '')),
            t(`settings:healthIntegrations.modules.${module.id}.fields.results`,
              t(`settings:healthIntegrations.modules.${module.id}.fields.dosage`,
                t(`settings:healthIntegrations.modules.${module.id}.fields.dates`, ''))),
            t(`settings:healthIntegrations.modules.${module.id}.fields.allergies`,
              t(`settings:healthIntegrations.modules.${module.id}.fields.frequency`,
                t(`settings:healthIntegrations.modules.${module.id}.fields.age`, ''))),
            t(`settings:healthIntegrations.modules.${module.id}.fields.notes`,
              t(`settings:healthIntegrations.modules.${module.id}.fields.reminders`,
                t(`settings:healthIntegrations.modules.${module.id}.fields.celebrations`, ''))),
          ].filter(Boolean);

          return (
            <Box key={module.id} bg="white" rounded="lg" shadow={2} p={4}>
              <HStack justifyContent="space-between" alignItems="center" mb={3}>
                <HStack space={3} alignItems="center" flex={1}>
                  <Icon
                    as={Ionicons}
                    name={module.icon}
                    size="xl"
                    color={module.iconColor}
                  />
                  <VStack flex={1}>
                    <Heading size="sm">
                      {t(`settings:healthIntegrations.modules.${module.id}.name`)}
                    </Heading>
                    <Text fontSize="xs" color="gray.600">
                      {t(`settings:healthIntegrations.modules.${module.id}.description`)}
                    </Text>
                  </VStack>
                </HStack>
                <Switch
                  isChecked={module.enabled}
                  onToggle={() => handleToggle(module)}
                  accessibilityLabel={t('settings:healthIntegrations.toggleLabel', {
                    module: t(`settings:healthIntegrations.modules.${module.id}.name`),
                  })}
                />
              </HStack>

              {module.enabled && (
                <Box mt={3} pt={3} borderTopWidth={1} borderTopColor="gray.200">
                  <Text fontSize="sm" fontWeight="semibold" mb={2}>
                    {t('settings:healthIntegrations.whatWillSync')}
                  </Text>
                  <VStack space={2}>
                    {fields.map((field, index) => (
                      <HStack key={index} space={2} alignItems="center">
                        <Icon
                          as={Ionicons}
                          name="checkmark-circle"
                          size="sm"
                          color="green.500"
                        />
                        <Text fontSize="sm" color="gray.700">
                          {field}
                        </Text>
                      </HStack>
                    ))}
                  </VStack>
                </Box>
              )}
            </Box>
          );
        })}

        {/* Sync Settings */}
        <Box bg="white" rounded="lg" shadow={2} p={4}>
          <HStack space={2} alignItems="center" mb={3}>
            <Icon as={Ionicons} name="sync" size="md" color="blue.500" />
            <Heading size="sm">{t('settings:healthIntegrations.sync.title')}</Heading>
          </HStack>
          <VStack space={4}>
            <Box>
              <Text fontSize="sm" fontWeight="medium" mb={2}>
                {t('settings:healthIntegrations.sync.frequency')}
              </Text>
              <Select
                selectedValue={syncInterval}
                onValueChange={(value) => setSyncInterval(value as typeof syncInterval)}
                accessibilityLabel={t('settings:healthIntegrations.sync.frequency')}
                placeholder={t('settings:healthIntegrations.sync.frequency')}
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <Icon as={Ionicons} name="checkmark" size="sm" />,
                }}
              >
                <Select.Item
                  label={t('settings:healthIntegrations.sync.daily')}
                  value="daily"
                />
                <Select.Item
                  label={t('settings:healthIntegrations.sync.weekly')}
                  value="weekly"
                />
                <Select.Item
                  label={t('settings:healthIntegrations.sync.monthly')}
                  value="monthly"
                />
              </Select>
              <Text fontSize="xs" color="gray.500" mt={1}>
                {t('settings:healthIntegrations.sync.frequencyDescription')}
              </Text>
            </Box>

            <Box bg="gray.50" rounded="md" p={3}>
              <Text fontSize="sm" fontWeight="medium">
                {t('settings:healthIntegrations.sync.nextSync', { time: 'Today at 11:30 PM' })}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {t('settings:healthIntegrations.sync.lastSync', { time: '2 hours ago' })}
              </Text>
            </Box>
          </VStack>
        </Box>

        {/* Data Privacy Notice */}
        <Box bg="white" rounded="lg" shadow={2} p={4}>
          <HStack space={2} alignItems="center" mb={3}>
            <Icon as={Ionicons} name="shield-checkmark" size="md" color="green.500" />
            <Heading size="sm">{t('settings:healthIntegrations.privacy.title')}</Heading>
          </HStack>
          <VStack space={2}>
            {[
              'encrypted',
              'hipaa',
              'noSharing',
              'control',
              'audits',
            ].map((feature) => (
              <HStack key={feature} space={2} alignItems="flex-start">
                <Icon
                  as={Ionicons}
                  name="checkmark-circle"
                  size="sm"
                  color="green.500"
                  mt={0.5}
                />
                <Text fontSize="sm" color="gray.700" flex={1}>
                  {t(`settings:healthIntegrations.privacy.features.${feature}`)}
                </Text>
              </HStack>
            ))}
          </VStack>
          <Text fontSize="xs" color="gray.600" mt={3}>
            {t('settings:healthIntegrations.privacy.links', {
              privacy: t('settings:healthIntegrations.privacy.privacyPolicy'),
              dataProtection: t('settings:healthIntegrations.privacy.dataProtectionAgreement'),
            })}
          </Text>
        </Box>

        {/* Supported Platforms */}
        <Box bg="white" rounded="lg" shadow={2} p={4}>
          <HStack space={2} alignItems="center" mb={3}>
            <Icon as={Ionicons} name="link" size="md" color="primary.500" />
            <Heading size="sm">{t('settings:healthIntegrations.platforms.title')}</Heading>
          </HStack>
          <VStack space={3}>
            {platforms.map((platform) => (
              <Pressable
                key={platform.id}
                onPress={() => {
                  // Handle platform connection
                }}
              >
                {({ isPressed }) => (
                  <HStack
                    space={3}
                    alignItems="center"
                    p={2}
                    rounded="md"
                    bg={isPressed ? 'gray.100' : 'transparent'}
                  >
                    <Icon
                      as={Ionicons}
                      name={platform.icon}
                      size="md"
                      color={platform.color}
                    />
                    <Text fontSize="sm" fontWeight="medium">
                      {t(`settings:healthIntegrations.platforms.${platform.id}`)}
                    </Text>
                  </HStack>
                )}
              </Pressable>
            ))}
          </VStack>
        </Box>
      </VStack>
    </ScrollView>
  );
}
