/**
 * GoogleCalendarIntegrationScreen.tsx
 *
 * Migrated from: src/pages/Settings/GoogleCalendarIntegration.tsx
 * Feature: sync
 */

import React, { useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Switch,
  Badge,
  useToast,
  Checkbox,
  Pressable,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface GoogleCalendarIntegrationProps {
  onChanges?: () => void;
}

export default function GoogleCalendarIntegrationScreen({
  onChanges,
}: GoogleCalendarIntegrationProps) {
  const { t } = useI18n();
  const toast = useToast();
  const [connected, setConnected] = useState(false);
  const [email, setEmail] = useState('');
  const [exportEnabled, setExportEnabled] = useState(false);
  const [importEnabled, setImportEnabled] = useState(false);
  const [selectedCalendars, setSelectedCalendars] = useState<string[]>([]);
  const [syncInterval, setSyncInterval] = useState<'hourly' | 'daily' | 'weekly'>('daily');

  const mockCalendars = [
    { id: 'primary', name: t('sync:integrations.googleCalendar.primaryCalendar', 'Primary Calendar'), selected: true },
    { id: 'family', name: t('sync:integrations.googleCalendar.familyEvents', 'Family Events'), selected: false },
    { id: 'birthdays', name: t('sync:integrations.googleCalendar.birthdays', 'Birthdays'), selected: false },
  ];

  const handleConnect = async () => {
    try {
      // Simulate OAuth flow
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setConnected(true);
      setEmail('user@gmail.com');
      setSelectedCalendars(['primary']);
      onChanges?.();
      toast.show({
        title: t('sync:integrations.googleCalendar.connected', 'Connected'),
        description: t('sync:integrations.googleCalendar.connectSuccess', 'Google Calendar connected successfully'),
        duration: 3000,
      });
    } catch (error) {
      toast.show({
        title: t('common:errors.error', 'Error'),
        description: t('sync:integrations.connectError', 'Failed to connect {{integration}}', { integration: 'Google Calendar' }),
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleDisconnect = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setConnected(false);
      setEmail('');
      setSelectedCalendars([]);
      setExportEnabled(false);
      setImportEnabled(false);
      onChanges?.();
      toast.show({
        title: t('sync:integrations.googleCalendar.disconnect', 'Disconnected'),
        description: t('sync:integrations.disconnectSuccess', '{{integration}} disconnected', { integration: 'Google Calendar' }),
        duration: 3000,
      });
    } catch (error) {
      toast.show({
        title: t('common:errors.error', 'Error'),
        description: t('sync:integrations.disconnectError', 'Failed to disconnect {{integration}}', { integration: 'Google Calendar' }),
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <VStack space={6} p={4}>
          {/* Connection Status */}
          <Box
            p={6}
            borderWidth={2}
            borderColor={connected ? 'green.200' : 'gray.200'}
            bg={connected ? 'green.50' : 'white'}
            rounded="lg"
            shadow="2"
          >
            <HStack alignItems="center" justifyContent="space-between">
              <HStack space={3} alignItems="center" flex={1}>
                <Icon
                  as={Ionicons}
                  name={connected ? 'checkmark-circle' : 'alert-circle'}
                  size="lg"
                  color={connected ? 'green.500' : 'gray.400'}
                />
                <VStack flex={1}>
                  <Heading size="md">
                    📅 {t('sync:integrations.googleCalendar.name', 'Google Calendar')}
                  </Heading>
                  <Text fontSize="sm" color="gray.600">
                    {connected
                      ? t('sync:integrations.googleCalendar.connected', 'Connected as {{email}}', { email })
                      : t('sync:integrations.googleCalendar.description', 'Sync events with Google Calendar')}
                  </Text>
                </VStack>
              </HStack>
              {connected && (
                <Button
                  variant="outline"
                  size="sm"
                  onPress={handleDisconnect}
                  leftIcon={<Icon as={Ionicons} name="unlink" size="sm" />}
                >
                  {t('sync:integrations.googleCalendar.disconnect', 'Disconnect')}
                </Button>
              )}
            </HStack>

            {!connected && (
              <Button mt={4} onPress={handleConnect}>
                🔗 {t('sync:integrations.googleCalendar.connect', 'Connect Google Calendar')}
              </Button>
            )}
          </Box>

          {connected && (
            <>
              {/* Permissions */}
              <Box p={6} bg="white" rounded="lg" shadow="2">
                <Heading size="sm" mb={4}>
                  {t('sync:integrations.googleCalendar.permissions', 'Permissions Granted')}
                </Heading>
                <VStack space={2}>
                  {[
                    t('sync:integrations.googleCalendar.perm1', 'Read calendar events'),
                    t('sync:integrations.googleCalendar.perm2', 'Create events in NestQuest calendar'),
                    t('sync:integrations.googleCalendar.perm3', 'Modify NestQuest calendar events'),
                    t('sync:integrations.googleCalendar.perm4', 'Delete events from NestQuest calendar'),
                  ].map((scope, idx) => (
                    <HStack key={idx} space={2} alignItems="center">
                      <Text color="green.500">✓</Text>
                      <Text fontSize="sm">{scope}</Text>
                    </HStack>
                  ))}
                </VStack>
                <Text fontSize="xs" color="gray.500" mt={3}>
                  {t('sync:integrations.googleCalendar.privacyNote', 'Only necessary permissions are requested. You can revoke access anytime.')}
                </Text>
              </Box>

              {/* Sync Settings */}
              <Box p={6} bg="white" rounded="lg" shadow="2">
                <Heading size="sm" mb={4}>
                  {t('sync:settings.title', 'Sync Settings')}
                </Heading>
                <VStack space={4}>
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={2}>
                      {t('sync:settings.syncInterval', 'Sync Frequency')}
                    </Text>
                    <HStack space={2}>
                      {(['hourly', 'daily', 'weekly'] as const).map((interval) => (
                        <Pressable
                          key={interval}
                          onPress={() => setSyncInterval(interval)}
                          flex={1}
                        >
                          <Box
                            px={4}
                            py={2}
                            rounded="lg"
                            bg={syncInterval === interval ? 'blue.500' : 'gray.100'}
                            alignItems="center"
                          >
                            <Text
                              fontSize="sm"
                              fontWeight="medium"
                              color={syncInterval === interval ? 'white' : 'gray.700'}
                            >
                              {interval.charAt(0).toUpperCase() + interval.slice(1)}
                            </Text>
                          </Box>
                        </Pressable>
                      ))}
                    </HStack>
                  </Box>

                  <HStack alignItems="center" justifyContent="space-between">
                    <VStack>
                      <Heading size="xs">{t('sync:integrations.googleCalendar.lastSync', 'Last Sync')}</Heading>
                      <Text fontSize="sm" color="gray.600">
                        {t('sync:integrations.googleCalendar.justNow', 'Just now')}
                      </Text>
                    </VStack>
                    <Button size="sm" variant="outline">
                      {t('sync:integrations.googleCalendar.syncNow', 'Sync Now')}
                    </Button>
                  </HStack>
                </VStack>
              </Box>

              {/* Calendar Selection */}
              <Box p={6} bg="white" rounded="lg" shadow="2">
                <Heading size="sm" mb={2}>
                  📆 {t('sync:integrations.googleCalendar.selectCalendars', 'Select Calendars')}
                </Heading>
                <Text fontSize="sm" color="gray.600" mb={4}>
                  {t('sync:integrations.googleCalendar.selectDescription', 'Choose which Google Calendars to sync with NestQuest')}
                </Text>
                <VStack space={3}>
                  {mockCalendars.map((cal) => (
                    <HStack key={cal.id} alignItems="center" justifyContent="space-between">
                      <HStack space={3} alignItems="center" flex={1}>
                        <Checkbox
                          value={cal.id}
                          isChecked={selectedCalendars.includes(cal.id)}
                          onChange={(checked) => {
                            if (checked) {
                              setSelectedCalendars([...selectedCalendars, cal.id]);
                            } else {
                              setSelectedCalendars(selectedCalendars.filter((id) => id !== cal.id));
                            }
                          }}
                        >
                          <Text fontSize="sm">{cal.name}</Text>
                        </Checkbox>
                      </HStack>
                      {cal.selected && <Badge colorScheme="blue">{t('sync:integrations.googleCalendar.primary', 'Primary')}</Badge>}
                    </HStack>
                  ))}
                </VStack>
              </Box>

              {/* Sync Direction */}
              <Box p={6} bg="white" rounded="lg" shadow="2">
                <Heading size="sm" mb={4}>
                  {t('sync:integrations.googleCalendar.syncDirection', 'Sync Direction')}
                </Heading>
                <VStack space={4}>
                  <HStack alignItems="center" justifyContent="space-between">
                    <VStack flex={1} mr={4}>
                      <Heading size="xs">
                        📤 {t('sync:integrations.googleCalendar.export', 'Export to Google Calendar')}
                      </Heading>
                      <Text fontSize="sm" color="gray.600">
                        {t('sync:integrations.googleCalendar.exportDesc', 'Send NestQuest events to Google Calendar')}
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={exportEnabled}
                      onToggle={() => setExportEnabled(!exportEnabled)}
                    />
                  </HStack>

                  <HStack alignItems="center" justifyContent="space-between">
                    <VStack flex={1} mr={4}>
                      <Heading size="xs">
                        📥 {t('sync:integrations.googleCalendar.import', 'Import from Google Calendar')}
                      </Heading>
                      <Text fontSize="sm" color="gray.600">
                        {t('sync:integrations.googleCalendar.importDesc', 'Bring Google Calendar events into NestQuest')}
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={importEnabled}
                      onToggle={() => setImportEnabled(!importEnabled)}
                    />
                  </HStack>
                </VStack>
                <Text fontSize="xs" color="gray.500" mt={3}>
                  {t('sync:integrations.googleCalendar.autoSyncNote', 'When enabled, events will automatically sync at your chosen frequency.')}
                </Text>
              </Box>

              {/* Data Preview */}
              <Box p={6} bg="white" rounded="lg" shadow="2">
                <Heading size="sm" mb={3}>
                  ℹ️ {t('sync:integrations.googleCalendar.whatGetsSynced', 'What Gets Synced')}
                </Heading>
                <VStack space={2}>
                  {[
                    { synced: true, label: t('sync:integrations.googleCalendar.syncItem1', 'Event title and description') },
                    { synced: true, label: t('sync:integrations.googleCalendar.syncItem2', 'Start and end times') },
                    { synced: true, label: t('sync:integrations.googleCalendar.syncItem3', 'Location information') },
                    { synced: true, label: t('sync:integrations.googleCalendar.syncItem4', 'Event notifications/reminders') },
                    { synced: false, label: t('sync:integrations.googleCalendar.noSyncItem1', 'Attendee lists (for privacy)') },
                    { synced: false, label: t('sync:integrations.googleCalendar.noSyncItem2', 'Meeting links (external)') },
                  ].map((item, idx) => (
                    <HStack key={idx} space={2} alignItems="center">
                      <Text color={item.synced ? 'green.500' : 'red.500'}>
                        {item.synced ? '✓' : '✗'}
                      </Text>
                      <Text fontSize="sm">{item.label}</Text>
                    </HStack>
                  ))}
                </VStack>
              </Box>
            </>
          )}
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
