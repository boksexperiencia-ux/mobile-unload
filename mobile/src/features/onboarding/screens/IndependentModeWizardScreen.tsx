/**
 * IndependentModeWizardScreen.tsx
 *
 * Migrated from: src/pages/Settings/IndependentModeWizard.tsx
 * Feature: onboarding
 *
 * Onboarding wizard for independent mode setup, guiding users through
 * language selection, theme customization, and notification preferences.
 */

import React, { useState } from 'react';
import { ScrollView, Dimensions } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Switch,
  Select,
  Icon,
  Pressable,
  Progress,
  useToast,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface IndependentModeWizardScreenProps {
  onComplete?: () => void;
}

type Step = 'welcome' | 'language' | 'theme' | 'notifications' | 'complete';
type Language = 'en' | 'es' | 'fr';
type Theme = 'Pro' | 'Play';

const AVAILABLE_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
] as const;

const AVAILABLE_TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
] as const;

export default function IndependentModeWizardScreen({ onComplete }: IndependentModeWizardScreenProps) {
  const { t } = useI18n();
  const toast = useToast();

  const [step, setStep] = useState<Step>('welcome');
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('Play');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [timezone, setTimezone] = useState<typeof AVAILABLE_TIMEZONES[number]>('America/New_York');

  const steps: Step[] = ['welcome', 'language', 'theme', 'notifications', 'complete'];
  const currentStepIndex = steps.indexOf(step);
  const progressPercent = ((currentStepIndex + 1) / steps.length) * 100;

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setStep(steps[currentStepIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setStep(steps[currentStepIndex - 1]);
    }
  };

  const handleComplete = async () => {
    try {
      // Simulate saving setup
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.show({
        title: t('onboarding:setupWizard.complete.welcomeMessage'),
        description: t('onboarding:setupWizard.complete.description'),
        duration: 3000,
      });
      onComplete?.();
    } catch (error) {
      toast.show({
        title: t('common:errors.error'),
        description: t('onboarding:setupWizard.complete.errorMessage'),
        status: 'error',
      });
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <VStack space={6} p={4} flex={1}>
        {/* Progress Bar */}
        <Box>
          <HStack justifyContent="space-between" mb={2}>
            <Heading size="md">{t('onboarding:setupWizard.title')}</Heading>
            <Text fontSize="sm" color="gray.600">
              {Math.round(progressPercent)}%
            </Text>
          </HStack>
          <Progress value={progressPercent} colorScheme="primary" size="sm" />
        </Box>

        {/* Welcome Step */}
        {step === 'welcome' && (
          <Box bg="white" rounded="lg" shadow={2} p={6} flex={1}>
            <VStack space={6} alignItems="center">
              <Text fontSize="5xl">👋</Text>
              <VStack space={2} alignItems="center">
                <Heading size="lg" textAlign="center">
                  {t('onboarding:setupWizard.welcome.title')}
                </Heading>
                <Text textAlign="center" color="gray.600">
                  {t('onboarding:setupWizard.welcome.description')}
                </Text>
              </VStack>
              <VStack space={2} alignSelf="stretch">
                {[0, 1, 2].map((index) => (
                  <HStack key={index} space={2} alignItems="center">
                    <Icon as={Ionicons} name="checkmark-circle" color="green.500" size="sm" />
                    <Text fontSize="sm">
                      {t(`onboarding:setupWizard.welcome.benefits.${index}`)}
                    </Text>
                  </HStack>
                ))}
              </VStack>
              <Button onPress={handleNext} size="lg" width="full">
                {t('onboarding:app.buttons.getStarted')}
              </Button>
            </VStack>
          </Box>
        )}

        {/* Language Step */}
        {step === 'language' && (
          <Box bg="white" rounded="lg" shadow={2} p={6} flex={1}>
            <VStack space={6} flex={1}>
              <VStack space={2}>
                <Heading size="md">{t('onboarding:setupWizard.language.title')}</Heading>
                <Text color="gray.600">
                  {t('onboarding:setupWizard.language.description')}
                </Text>
              </VStack>

              <VStack space={3} flex={1}>
                {AVAILABLE_LANGUAGES.map((lang) => (
                  <Pressable
                    key={lang.code}
                    onPress={() => setLanguage(lang.code)}
                  >
                    {({ isPressed }) => (
                      <Box
                        p={4}
                        rounded="lg"
                        borderWidth={2}
                        borderColor={language === lang.code ? 'primary.500' : 'gray.200'}
                        bg={
                          isPressed
                            ? 'gray.100'
                            : language === lang.code
                            ? 'primary.50'
                            : 'transparent'
                        }
                      >
                        <Text fontWeight="medium">{lang.name}</Text>
                      </Box>
                    )}
                  </Pressable>
                ))}
              </VStack>

              <HStack space={3} justifyContent="space-between">
                <Button variant="outline" onPress={handlePrev} flex={1}>
                  {t('onboarding:setupWizard.buttons.back')}
                </Button>
                <Button onPress={handleNext} flex={1}>
                  {t('onboarding:setupWizard.buttons.continue')}
                </Button>
              </HStack>
            </VStack>
          </Box>
        )}

        {/* Theme Step */}
        {step === 'theme' && (
          <Box bg="white" rounded="lg" shadow={2} p={6} flex={1}>
            <VStack space={6} flex={1}>
              <VStack space={2}>
                <Heading size="md">{t('onboarding:setupWizard.theme.title')}</Heading>
                <Text color="gray.600">
                  {t('onboarding:setupWizard.theme.description')}
                </Text>
              </VStack>

              <VStack space={4} flex={1}>
                {(['Pro', 'Play'] as const).map((themeOption) => (
                  <Pressable
                    key={themeOption}
                    onPress={() => setTheme(themeOption)}
                  >
                    {({ isPressed }) => (
                      <Box
                        p={6}
                        rounded="lg"
                        borderWidth={2}
                        borderColor={theme === themeOption ? 'primary.500' : 'gray.200'}
                        bg={
                          isPressed
                            ? 'gray.100'
                            : theme === themeOption
                            ? 'primary.50'
                            : 'transparent'
                        }
                        alignItems="center"
                      >
                        <Text fontSize="4xl" mb={2}>
                          {themeOption === 'Pro' ? '💼' : '🎮'}
                        </Text>
                        <Heading size="sm" mb={1}>
                          {t(`onboarding:setupWizard.theme.modeLabel`, {
                            mode: themeOption,
                          })}
                        </Heading>
                        <Text fontSize="xs" color="gray.600">
                          {themeOption === 'Pro'
                            ? t('onboarding:setupWizard.theme.professional')
                            : t('onboarding:setupWizard.theme.playful')}
                        </Text>
                      </Box>
                    )}
                  </Pressable>
                ))}
              </VStack>

              <HStack space={3} justifyContent="space-between">
                <Button variant="outline" onPress={handlePrev} flex={1}>
                  {t('onboarding:setupWizard.buttons.back')}
                </Button>
                <Button onPress={handleNext} flex={1}>
                  {t('onboarding:setupWizard.buttons.continue')}
                </Button>
              </HStack>
            </VStack>
          </Box>
        )}

        {/* Notifications Step */}
        {step === 'notifications' && (
          <Box bg="white" rounded="lg" shadow={2} p={6} flex={1}>
            <VStack space={6} flex={1}>
              <VStack space={2}>
                <Heading size="md">{t('onboarding:setupWizard.notifications.title')}</Heading>
              </VStack>

              <VStack space={4} flex={1}>
                <Box>
                  <HStack justifyContent="space-between" alignItems="center" mb={2}>
                    <Heading size="sm">
                      {t('onboarding:setupWizard.notifications.enableLabel')}
                    </Heading>
                    <Switch
                      isChecked={notificationsEnabled}
                      onToggle={setNotificationsEnabled}
                    />
                  </HStack>
                  <Text fontSize="sm" color="gray.600">
                    {t('onboarding:setupWizard.notifications.enableDescription')}
                  </Text>
                </Box>

                {notificationsEnabled && (
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={2}>
                      {t('onboarding:setupWizard.notifications.timezoneLabel')}
                    </Text>
                    <Select
                      selectedValue={timezone}
                      onValueChange={(value) => setTimezone(value as typeof timezone)}
                      accessibilityLabel={t('onboarding:setupWizard.notifications.timezoneLabel')}
                      _selectedItem={{
                        bg: 'primary.100',
                        endIcon: <Icon as={Ionicons} name="checkmark" size="sm" />,
                      }}
                    >
                      {AVAILABLE_TIMEZONES.map((tz) => (
                        <Select.Item key={tz} label={tz} value={tz} />
                      ))}
                    </Select>
                    <Text fontSize="xs" color="gray.500" mt={1}>
                      {t('onboarding:setupWizard.notifications.timezoneHelp')}
                    </Text>
                  </Box>
                )}
              </VStack>

              <HStack space={3} justifyContent="space-between">
                <Button variant="outline" onPress={handlePrev} flex={1}>
                  {t('onboarding:setupWizard.buttons.back')}
                </Button>
                <Button onPress={handleNext} flex={1}>
                  {t('onboarding:setupWizard.buttons.continue')}
                </Button>
              </HStack>
            </VStack>
          </Box>
        )}

        {/* Complete Step */}
        {step === 'complete' && (
          <Box bg="white" rounded="lg" shadow={2} p={6} flex={1}>
            <VStack space={6} alignItems="center" flex={1}>
              <Text fontSize="6xl">🎉</Text>
              <VStack space={2} alignItems="center">
                <Heading size="lg" textAlign="center">
                  {t('onboarding:setupWizard.complete.title')}
                </Heading>
                <Text textAlign="center" color="gray.600">
                  {t('onboarding:setupWizard.complete.description')}
                </Text>
              </VStack>
              <VStack space={2} alignSelf="stretch" bg="gray.50" p={4} rounded="lg">
                <HStack justifyContent="space-between">
                  <Text fontWeight="medium">
                    {t('onboarding:setupWizard.complete.languageLabel')}
                  </Text>
                  <Text>{language.toUpperCase()}</Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text fontWeight="medium">
                    {t('onboarding:setupWizard.complete.themeLabel')}
                  </Text>
                  <Text>
                    {t('onboarding:setupWizard.theme.modeLabel', { mode: theme })}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between">
                  <Text fontWeight="medium">
                    {t('onboarding:setupWizard.complete.notificationsLabel')}
                  </Text>
                  <Text>
                    {notificationsEnabled
                      ? t('onboarding:setupWizard.complete.enabled')
                      : t('onboarding:setupWizard.complete.disabled')}
                  </Text>
                </HStack>
              </VStack>
              <Button onPress={handleComplete} size="lg" width="full" mt="auto">
                {t('onboarding:setupWizard.buttons.startUsing')}
              </Button>
            </VStack>
          </Box>
        )}
      </VStack>
    </ScrollView>
  );
}
