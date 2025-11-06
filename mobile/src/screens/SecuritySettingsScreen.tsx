import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
  useToast,
  Switch,
  Divider,
  Badge,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import {
  getSecuritySettings,
  getActiveSessions,
  closeSession,
  closeAllOtherSessions,
  getTrustedDevices,
  removeTrustedDevice,
} from '../features/settings/services/securityService';
import type {
  SecuritySettings as SecuritySettingsType,
  ActiveSession,
  TrustedDevice,
} from '../types/settings';

export default function SecuritySettingsScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const { t } = useI18n();
  const [settings, setSettings] = useState<SecuritySettingsType | null>(null);
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSecurityData = useCallback(async () => {
    try {
      const [settingsRes, sessionsRes, devicesRes] = await Promise.all([
        getSecuritySettings(),
        getActiveSessions(),
        getTrustedDevices(),
      ]);

      if (settingsRes.success && settingsRes.data)
        setSettings(settingsRes.data);
      if (sessionsRes.success && sessionsRes.data)
        setSessions(sessionsRes.data);
      if (devicesRes.success && devicesRes.data) setDevices(devicesRes.data);
    } catch {
      toast.show({
        description: t('settings:security.messages.loadFailed', 'Failed to load security settings')
      });
    } finally {
      setLoading(false);
    }
  }, [toast, t]);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const handleCloseSession = async (sessionId: string) => {
    try {
      const result = await closeSession(sessionId);
      if (result.success && result.data) {
        setSessions(result.data);
        toast.show({
          description: t('settings:security.messages.sessionClosed', 'Session closed'),
          duration: 2000
        });
      }
    } catch {
      toast.show({
        description: t('settings:security.messages.sessionCloseFailed', 'Failed to close session')
      });
    }
  };

  const handleRemoveDevice = async (deviceId: string) => {
    try {
      const result = await removeTrustedDevice(deviceId);
      if (result.success && result.data) {
        setDevices(result.data);
        toast.show({
          description: t('settings:security.messages.deviceRemoved', 'Device removed'),
          duration: 2000
        });
      }
    } catch {
      toast.show({
        description: t('settings:security.messages.deviceRemoveFailed', 'Failed to remove device')
      });
    }
  };

  if (loading || !settings) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <VStack flex={1} alignItems="center" justifyContent="center">
          <Text color="gray.600">{t('settings:security.loading', 'Loading...')}</Text>
        </VStack>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
      edges={['bottom']}
    >
      <VStack bg="white" shadow={1} px={4} py={3}>
        <HStack alignItems="center" space={2}>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => navigation.goBack()}
            leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          />
          <Heading size="lg">{t('settings:security.title', 'Security')}</Heading>
        </HStack>
      </VStack>

      <ScrollView flex={1} px={4} py={4} showsVerticalScrollIndicator={false}>
        <VStack space={4}>
          {/* 2FA */}
          <Box
            bg="white"
            rounded="xl"
            p={4}
            shadow={1}
            borderLeftWidth={4}
            borderLeftColor="blue.500"
          >
            <HStack alignItems="center" justifyContent="space-between" mb={2}>
              <Heading size="sm" color="slate.900">
                🔐 {t('settings:security.twoFactor.title', 'Two-Factor Auth')}
              </Heading>
              <Badge
                bg={settings.twoFactorEnabled ? 'green.500' : 'red.500'}
                rounded="full"
              >
                <Text color="white" fontSize="xs" fontWeight="bold">
                  {t(
                    settings.twoFactorEnabled
                      ? 'settings:security.twoFactor.enabled'
                      : 'settings:security.twoFactor.disabled',
                    settings.twoFactorEnabled ? 'Enabled' : 'Disabled'
                  )}
                </Text>
              </Badge>
            </HStack>
            <Text fontSize="sm" color="gray.600" mb={3}>
              {t('settings:security.twoFactor.description', 'Add extra layer of security')}
            </Text>
            <Button
              variant={settings.twoFactorEnabled ? 'outline' : 'solid'}
              bg={settings.twoFactorEnabled ? 'transparent' : 'blue.500'}
              borderColor="blue.500"
              _text={{
                color: settings.twoFactorEnabled ? 'blue.500' : 'white',
                fontWeight: 'bold',
              }}
            >
              {t(
                settings.twoFactorEnabled
                  ? 'settings:security.twoFactor.disable'
                  : 'settings:security.twoFactor.enable',
                settings.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'
              )}
            </Button>
          </Box>

          {/* Active Sessions */}
          <Box>
            <HStack justifyContent="space-between" alignItems="center" mb={3}>
              <Heading size="sm" color="slate.900">
                📱 {t('settings:security.sessions.title', 'Active Sessions')}
              </Heading>
              <Badge bg="gray.100" rounded="full">
                <Text color="slate.900" fontSize="xs" fontWeight="bold">
                  {sessions.length}
                </Text>
              </Badge>
            </HStack>

            <VStack space={2}>
              {sessions.map(session => (
                <Box key={session.id} bg="white" rounded="lg" p={3} shadow={1}>
                  <HStack
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={2}
                  >
                    <VStack flex={1}>
                      <HStack alignItems="center" space={2} mb={1}>
                        <Ionicons
                          name={
                            session.deviceType === 'mobile'
                              ? 'phone-portrait'
                              : 'laptop'
                          }
                          size={16}
                          color="#8B5CF6"
                        />
                        <Text fontWeight="bold" color="slate.900">
                          {session.deviceName}
                        </Text>
                        {session.isCurrent && (
                          <Badge bg="purple.500" rounded="full">
                            <Text color="white" fontSize="xs" fontWeight="bold">
                              {t('settings:security.sessions.current', 'Current')}
                            </Text>
                          </Badge>
                        )}
                      </HStack>
                      <Text fontSize="xs" color="gray.600" ml={6}>
                        {session.estimatedLocation}
                      </Text>
                    </VStack>
                    {!session.isCurrent && (
                      <Button
                        size="xs"
                        variant="outline"
                        borderColor="red.500"
                        onPress={() => handleCloseSession(session.id)}
                      >
                        <Ionicons name="close" size={16} color="#EF4444" />
                      </Button>
                    )}
                  </HStack>
                </Box>
              ))}
            </VStack>

            {sessions.length > 1 && (
              <Button
                mt={3}
                variant="outline"
                borderColor="red.500"
                _text={{ color: 'red.500', fontWeight: 'bold' }}
                onPress={() => closeAllOtherSessions()}
              >
                {t('settings:security.sessions.closeAll', 'Close All Other Sessions')}
              </Button>
            )}
          </Box>

          {/* Trusted Devices */}
          <Box>
            <HStack justifyContent="space-between" alignItems="center" mb={3}>
              <Heading size="sm" color="slate.900">
                {t('settings:security.trustedDevices.title', 'Trusted Devices')}
              </Heading>
              <Badge bg="gray.100" rounded="full">
                <Text color="slate.900" fontSize="xs" fontWeight="bold">
                  {devices.length}
                </Text>
              </Badge>
            </HStack>

            <VStack space={2}>
              {devices.length > 0 ? (
                devices.map(device => (
                  <Box key={device.id} bg="white" rounded="lg" p={3} shadow={1}>
                    <HStack
                      justifyContent="space-between"
                      alignItems="flex-start"
                    >
                      <VStack flex={1}>
                        <HStack alignItems="center" space={2} mb={1}>
                          <Ionicons
                            name={
                              device.deviceType === 'mobile'
                                ? 'phone-portrait'
                                : 'laptop'
                            }
                            size={16}
                            color="#10B981"
                          />
                          <Text fontWeight="bold" color="slate.900">
                            {device.deviceName}
                          </Text>
                        </HStack>
                        <Text fontSize="xs" color="gray.600" ml={6}>
                          {t('settings:security.trustedDevices.added', 'Added {{date}}', {
                            date: new Date(device.addedAt).toLocaleDateString()
                          })}
                        </Text>
                      </VStack>
                      <Button
                        size="xs"
                        variant="outline"
                        borderColor="red.500"
                        onPress={() => handleRemoveDevice(device.id)}
                      >
                        <Ionicons name="close" size={16} color="#EF4444" />
                      </Button>
                    </HStack>
                  </Box>
                ))
              ) : (
                <Text color="gray.600" textAlign="center" py={4}>
                  {t('settings:security.trustedDevices.empty', 'No trusted devices yet')}
                </Text>
              )}
            </VStack>
          </Box>

          {/* Security Alerts */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="sm" mb={4} color="slate.900">
              🚨 {t('settings:security.alerts.title', 'Security Alerts')}
            </Heading>
            <VStack space={4}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    {t('settings:security.alerts.loginAlerts', 'Login Alerts')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t('settings:security.alerts.loginAlertsDescription', 'Notify of new logins')}
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.loginAlerts}
                  onToggle={() => {}}
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    {t('settings:security.alerts.unusualActivity', 'Unusual Activity')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t('settings:security.alerts.unusualActivityDescription', 'Alert on suspicious activity')}
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.unusualActivityAlert}
                  onToggle={() => {}}
                  colorScheme="purple"
                />
              </HStack>
            </VStack>
          </Box>

          <Box mb={4} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
