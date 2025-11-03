import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
  Pressable,
  useToast,
  Switch,
  Divider,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import {
  getHouseholdSettings,
  getAvailableLanguages,
  getAvailableTimezones,
} from '../features/settings/services/settingsService';
import type { HouseholdSettings } from '../types/settings';

export default function HouseholdSettingsScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const [settings, setSettings] = useState<HouseholdSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [languages] = useState(getAvailableLanguages());
  const [_timezones] = useState(getAvailableTimezones());

  const loadSettings = useCallback(async () => {
    try {
      const result = await getHouseholdSettings();
      if (result.success && result.data) {
        setSettings(result.data);
      }
    } catch {
      toast.show({ description: 'Failed to load settings' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  if (loading || !settings) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <VStack flex={1} alignItems="center" justifyContent="center">
          <Text color="gray.600">Loading...</Text>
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
          <Heading size="lg">Household Settings</Heading>
        </HStack>
      </VStack>

      <ScrollView flex={1} px={4} py={4} showsVerticalScrollIndicator={false}>
        <VStack space={4}>
          {/* Household Info */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={3} color="slate.900">
              🏠 Household Info
            </Heading>
            <VStack space={3}>
              <Box>
                <Text fontSize="xs" color="gray.600" mb={1} fontWeight="600">
                  HOUSEHOLD NAME
                </Text>
                <Text fontSize="md" color="slate.900" fontWeight="bold">
                  {settings.name}
                </Text>
              </Box>
              {settings.adminId && (
                <Box>
                  <Text fontSize="xs" color="gray.600" mb={1} fontWeight="600">
                    ADMIN
                  </Text>
                  <Text fontSize="md" color="slate.900" fontWeight="bold">
                    {settings.adminId}
                  </Text>
                </Box>
              )}
            </VStack>
          </Box>

          {/* Language & Region */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={3} color="slate.900">
              🌍 Language & Region
            </Heading>
            <VStack space={3}>
              <Box>
                <Text fontSize="xs" color="gray.600" mb={2} fontWeight="600">
                  LANGUAGE
                </Text>
                <HStack space={2} flexWrap="wrap">
                  {languages.map((lang: any) => (
                    <Pressable
                      key={lang.code}
                      px={4}
                      py={2}
                      rounded="full"
                      bg={
                        settings.language === lang.code
                          ? 'purple.500'
                          : 'gray.100'
                      }
                      onPress={() =>
                        toast.show({ description: `Language: ${lang.name}` })
                      }
                    >
                      <Text
                        fontSize="sm"
                        fontWeight="600"
                        color={
                          settings.language === lang.code
                            ? 'white'
                            : 'slate.900'
                        }
                      >
                        {lang.code.toUpperCase()}
                      </Text>
                    </Pressable>
                  ))}
                </HStack>
              </Box>

              <Divider />

              <Box>
                <Text fontSize="xs" color="gray.600" mb={2} fontWeight="600">
                  TIMEZONE
                </Text>
                <Box bg="gray.50" rounded="lg" p={3}>
                  <Text fontSize="sm" color="slate.900" fontWeight="600">
                    {settings.timezone}
                  </Text>
                </Box>
              </Box>

              <Box>
                <Text fontSize="xs" color="gray.600" mb={2} fontWeight="600">
                  CURRENCY
                </Text>
                <Box bg="gray.50" rounded="lg" p={3}>
                  <Text fontSize="sm" color="slate.900" fontWeight="600">
                    {settings.currency}
                  </Text>
                </Box>
              </Box>
            </VStack>
          </Box>

          {/* Privacy Settings */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              🔒 Privacy & Data
            </Heading>
            <VStack space={4}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Allow Analytics
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Help improve NestQuest
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.generalPrivacy?.allowAnalytics ?? true}
                  onToggle={() =>
                    toast.show({ description: 'Analytics toggled' })
                  }
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Third-party Sharing
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Share with trusted partners
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.generalPrivacy?.allowThirdPartySharing ?? false}
                  onToggle={() =>
                    toast.show({ description: 'Sharing toggled' })
                  }
                  colorScheme="purple"
                />
              </HStack>
            </VStack>
          </Box>

          {/* AI Settings */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              🤖 AI Settings
            </Heading>
            <VStack space={3}>
              <HStack justifyContent="space-between">
                <Text fontWeight="600" color="slate.900">
                  Intensity
                </Text>
                <Box bg="purple.100" rounded="full" px={3} py={1}>
                  <Text fontSize="xs" fontWeight="bold" color="purple.700">
                    {(settings.ai?.intensity ?? 'medium').toUpperCase()}
                  </Text>
                </Box>
              </HStack>

              <HStack justifyContent="space-between">
                <Text fontWeight="600" color="slate.900">
                  Tone
                </Text>
                <Box bg="blue.100" rounded="full" px={3} py={1}>
                  <Text fontSize="xs" fontWeight="bold" color="blue.700">
                    {(settings.ai?.tone ?? 'friendly').toUpperCase()}
                  </Text>
                </Box>
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <Text fontWeight="600" color="slate.900">
                  Require Confirmation
                </Text>
                <Switch
                  isChecked={settings.ai?.requireConfirmationForSensitive ?? true}
                  onToggle={() => {}}
                  colorScheme="purple"
                />
              </HStack>

              <HStack justifyContent="space-between" alignItems="center">
                <Text fontWeight="600" color="slate.900">
                  Privacy Mode
                </Text>
                <Switch
                  isChecked={settings.ai?.privacyMode ?? false}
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
