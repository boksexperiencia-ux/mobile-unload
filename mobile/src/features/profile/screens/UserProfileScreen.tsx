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
  Badge,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import { getUserSettings, updateTheme } from '@/features/settings/services/settingsService';
import type { UserSettings, AppTheme } from '@/features/settings/types/settings';

export default function UserProfileScreen() {
  const navigation = useNavigation();
  const { t } = useI18n();
  const toast = useToast();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const result = await getUserSettings();
      if (result.success && result.data) {
        setSettings(result.data);
      }
    } catch {
      toast.show({ description: t('settings:userProfile.loadError', 'Failed to load settings') });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleThemeChange = async (newTheme: AppTheme) => {
    try {
      const result = await updateTheme(newTheme);
      if (result.success && result.data) {
        setSettings(result.data);
        toast.show({ description: t('settings:userProfile.themeChanged', 'Theme changed to {{theme}} Mode', { theme: newTheme }) });
      }
    } catch {
      toast.show({
        description: t('settings:userProfile.updateError', 'Failed to update theme'),
        variant: 'solid',
        duration: 2000,
      });
    }
  };

  if (loading || !settings) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <VStack flex={1} alignItems="center" justifyContent="center">
          <Text color="gray.600">{t('settings:userProfile.loading', 'Loading...')}</Text>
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
          <Heading size="lg">{t('settings:userProfile.title', 'My Profile')}</Heading>
        </HStack>
      </VStack>

      <ScrollView flex={1} px={4} py={4} showsVerticalScrollIndicator={false}>
        <VStack space={4}>
          {/* Profile Info */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={3} color="slate.900">
              👤 {t('settings:userProfile.profileInfo', 'Profile Information')}
            </Heading>
            <VStack space={3}>
              <HStack justifyContent="space-between" alignItems="flex-start">
                <VStack flex={1}>
                  <Text fontSize="xs" color="gray.600" mb={1} fontWeight="600">
                    {t('settings:userProfile.userId', 'USER ID')}
                  </Text>
                  <Text fontSize="sm" color="slate.900" fontWeight="500">
                    {settings.userId}
                  </Text>
                </VStack>
                <Badge
                  bg={settings.role === 'admin' ? 'purple.500' : 'blue.500'}
                  rounded="full"
                >
                  <Text color="white" fontSize="xs" fontWeight="bold">
                    {settings.role}
                  </Text>
                </Badge>
              </HStack>

              <Divider />

              <Box>
                <Text fontSize="xs" color="gray.600" mb={1} fontWeight="600">
                  {t('settings:userProfile.household', 'HOUSEHOLD')}
                </Text>
                <Text fontSize="sm" color="slate.900" fontWeight="500">
                  {settings.householdId}
                </Text>
              </Box>
            </VStack>
          </Box>

          {/* Theme Selection */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              🎨 {t('settings:userProfile.appearance', 'Appearance')}
            </Heading>
            <HStack space={3}>
              {(['Pro', 'Play'] as const).map(theme => (
                <Pressable
                  key={theme}
                  flex={1}
                  onPress={() => handleThemeChange(theme)}
                >
                  {({ isPressed }) => (
                    <Box
                      p={4}
                      rounded="lg"
                      bg={
                        settings.theme === theme
                          ? theme === 'Pro'
                            ? 'blue.100'
                            : 'purple.100'
                          : 'gray.100'
                      }
                      borderWidth={settings.theme === theme ? 2 : 0}
                      borderColor={theme === 'Pro' ? 'blue.500' : 'purple.500'}
                      alignItems="center"
                      opacity={isPressed ? 0.8 : 1}
                    >
                      <Text fontSize="2xl" mb={2}>
                        {theme === 'Pro' ? '💼' : '🎮'}
                      </Text>
                      <Text fontWeight="600" color="slate.900" fontSize="sm">
                        {t(`settings:userProfile.${theme.toLowerCase()}Mode`, `${theme} Mode`)}
                      </Text>
                      <Text
                        fontSize="xs"
                        color="gray.600"
                        mt={1}
                        textAlign="center"
                      >
                        {t(`settings:userProfile.${theme === 'Pro' ? 'professional' : 'playful'}`, theme === 'Pro' ? 'Professional' : 'Playful')}
                      </Text>
                    </Box>
                  )}
                </Pressable>
              ))}
            </HStack>
          </Box>

          {/* Preferences */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              ⚙️ {t('settings:userProfile.preferences', 'Preferences')}
            </Heading>
            <VStack space={4}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    {t('settings:userProfile.autoSave', 'Auto-save Changes')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t('settings:userProfile.autoSaveDescription', 'Save settings automatically')}
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.autoSave}
                  onToggle={() => {}}
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    {t('settings:userProfile.extendedAnalytics', 'Extended Analytics')}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {t('settings:userProfile.extendedAnalyticsDescription', 'Share detailed usage data')}
                  </Text>
                </VStack>
                <Switch
                  isChecked={true}
                  onToggle={() => {}}
                  colorScheme="purple"
                />
              </HStack>
            </VStack>
          </Box>

          {/* Account Actions */}
          <VStack space={2} mt={2}>
            <Button
              variant="outline"
              borderColor="blue.500"
              _text={{ color: 'blue.500', fontWeight: 'bold' }}
              leftIcon={<Ionicons name="key" size={18} color="#3B82F6" />}
            >
              {t('settings:userProfile.changePassword', 'Change Password')}
            </Button>

            <Button
              variant="outline"
              borderColor="green.500"
              _text={{ color: 'green.500', fontWeight: 'bold' }}
              leftIcon={<Ionicons name="download" size={18} color="#10B981" />}
            >
              {t('settings:userProfile.downloadData', 'Download My Data')}
            </Button>

            <Button
              variant="outline"
              borderColor="red.500"
              _text={{ color: 'red.500', fontWeight: 'bold' }}
              leftIcon={<Ionicons name="trash" size={18} color="#EF4444" />}
            >
              {t('settings:userProfile.deleteAccount', 'Delete Account')}
            </Button>
          </VStack>

          <Box mb={4} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
