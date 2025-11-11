import React, { useState } from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
  Pressable,
  useToast,
  Switch,
  Progress,
  ScrollView,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@/utils/navigation';
import {
  getAvailableLanguages,
  getAvailableTimezones,
} from '@/features/settings/services/settingsService';
import type { Language } from '@/features/settings/types/settings';
import type { AppTheme } from '@/types/settings';
import { useI18n } from '@/i18n/hooks';

type Step = 'welcome' | 'language' | 'theme' | 'notifications' | 'complete';

const getSteps = (t: (key: string) => string): Array<{ id: Step; titleKey: string; icon: string }> => [
  { id: 'welcome', titleKey: 'onboarding:setupWizard.steps.welcome', icon: '👋' },
  { id: 'language', titleKey: 'onboarding:setupWizard.steps.language', icon: '🌍' },
  { id: 'theme', titleKey: 'onboarding:setupWizard.steps.theme', icon: '🎨' },
  { id: 'notifications', titleKey: 'onboarding:setupWizard.steps.notifications', icon: '🔔' },
  { id: 'complete', titleKey: 'onboarding:setupWizard.steps.complete', icon: '🎉' },
];

export default function SetupWizardScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const { t } = useI18n();
  const [step, setStep] = useState<Step>('welcome');
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<AppTheme>('Play');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [timezone, setTimezone] = useState('America/New_York');
  const languages = getAvailableLanguages();
  const timezones = getAvailableTimezones();

  const STEPS = getSteps(t);
  const stepIndex = STEPS.findIndex(s => s.id === step);
  const progressPercent = ((stepIndex + 1) / STEPS.length) * 100;

  const handleNext = () => {
    const stepIds: Step[] = [
      'welcome',
      'language',
      'theme',
      'notifications',
      'complete',
    ];
    const currentIndex = stepIds.indexOf(step);
    if (currentIndex < stepIds.length - 1) {
      setStep(stepIds[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    const stepIds: Step[] = [
      'welcome',
      'language',
      'theme',
      'notifications',
      'complete',
    ];
    const currentIndex = stepIds.indexOf(step);
    if (currentIndex > 0) {
      setStep(stepIds[currentIndex - 1]);
    }
  };

  const handleComplete = async () => {
    try {
      toast.show({ description: t('onboarding:setupWizard.complete.welcomeMessage'), duration: 2000 });
      navigation.navigate('Home');
    } catch (error) {
      toast.show({ description: t('onboarding:setupWizard.complete.errorMessage') });
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
      edges={['top', 'bottom']}
    >
      {/* Progress Bar */}
      <Box
        px={4}
        py={4}
        bg="white"
        borderBottomWidth={1}
        borderBottomColor="gray.200"
      >
        <HStack justifyContent="space-between" alignItems="center" mb={2}>
          <Heading size="lg" color="slate.900">
            {t('onboarding:setupWizard.title')}
          </Heading>
          <Text fontSize="sm" fontWeight="bold" color="purple.600">
            {t('onboarding:setupWizard.progress', { current: stepIndex + 1, total: STEPS.length })}
          </Text>
        </HStack>
        <Progress
          value={progressPercent}
          size="sm"
          bg="gray.200"
          rounded="full"
        />
      </Box>

      <ScrollView flex={1} px={4} py={6} showsVerticalScrollIndicator={false}>
        <VStack space={6}>
          {/* Welcome Step */}
          {step === 'welcome' && (
            <VStack space={6} alignItems="center">
              <Box
                w={20}
                h={20}
                bg="purple.100"
                rounded="full"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize="5xl">👋</Text>
              </Box>
              <VStack space={3} alignItems="center">
                <Heading size="2xl" textAlign="center" color="slate.900">
                  {t('onboarding:setupWizard.welcome.title')}
                </Heading>
                <Text fontSize="md" textAlign="center" color="gray.600">
                  {t('onboarding:setupWizard.welcome.description')}
                </Text>
              </VStack>
              <VStack space={2} alignItems="flex-start">
                <HStack space={2} alignItems="flex-start">
                  <Text color="green.500" fontWeight="bold">
                    ✓
                  </Text>
                  <Text color="gray.700">{t('onboarding:setupWizard.welcome.benefits.0')}</Text>
                </HStack>
                <HStack space={2} alignItems="flex-start">
                  <Text color="green.500" fontWeight="bold">
                    ✓
                  </Text>
                  <Text color="gray.700">
                    {t('onboarding:setupWizard.welcome.benefits.1')}
                  </Text>
                </HStack>
                <HStack space={2} alignItems="flex-start">
                  <Text color="green.500" fontWeight="bold">
                    ✓
                  </Text>
                  <Text color="gray.700">{t('onboarding:setupWizard.welcome.benefits.2')}</Text>
                </HStack>
              </VStack>
            </VStack>
          )}

          {/* Language Step */}
          {step === 'language' && (
            <VStack space={4}>
              <Heading size="xl" textAlign="center" color="slate.900">
                {t('onboarding:setupWizard.language.title')}
              </Heading>
              <Text textAlign="center" color="gray.600" mb={2}>
                {t('onboarding:setupWizard.language.description')}
              </Text>
              <VStack space={2}>
                {languages.map(lang => (
                  <Pressable
                    key={lang.code}
                    onPress={() => setLanguage(lang.code as Language)}
                  >
                    {({ isPressed }) => (
                      <Box
                        p={4}
                        rounded="lg"
                        bg={language === lang.code ? 'purple.100' : 'white'}
                        borderWidth={language === lang.code ? 2 : 0}
                        borderColor="purple.500"
                        shadow={1}
                        opacity={isPressed ? 0.8 : 1}
                      >
                        <Text
                          fontWeight={language === lang.code ? 'bold' : '600'}
                          color={
                            language === lang.code ? 'purple.700' : 'slate.900'
                          }
                        >
                          {lang.name}
                        </Text>
                      </Box>
                    )}
                  </Pressable>
                ))}
              </VStack>
            </VStack>
          )}

          {/* Theme Step */}
          {step === 'theme' && (
            <VStack space={4}>
              <Heading size="xl" textAlign="center" color="slate.900">
                {t('onboarding:setupWizard.theme.title')}
              </Heading>
              <Text textAlign="center" color="gray.600" mb={2}>
                {t('onboarding:setupWizard.theme.description')}
              </Text>
              <HStack space={3}>
                {(['Pro', 'Play'] as const).map(themeOption => (
                  <Pressable key={themeOption} flex={1} onPress={() => setTheme(themeOption)}>
                    {({ isPressed }) => (
                      <Box
                        p={4}
                        rounded="lg"
                        bg={
                          theme === themeOption
                            ? themeOption === 'Pro'
                              ? 'blue.100'
                              : 'purple.100'
                            : 'white'
                        }
                        borderWidth={theme === themeOption ? 2 : 0}
                        borderColor={themeOption === 'Pro' ? 'blue.500' : 'purple.500'}
                        shadow={1}
                        alignItems="center"
                        opacity={isPressed ? 0.8 : 1}
                      >
                        <Text fontSize="3xl" mb={2}>
                          {themeOption === 'Pro' ? '💼' : '🎮'}
                        </Text>
                        <Text fontWeight="bold" color="slate.900" fontSize="sm">
                          {t('onboarding:setupWizard.theme.modeLabel', { mode: themeOption })}
                        </Text>
                        <Text fontSize="xs" color="gray.600" mt={1}>
                          {themeOption === 'Pro' ? t('onboarding:setupWizard.theme.professional') : t('onboarding:setupWizard.theme.playful')}
                        </Text>
                      </Box>
                    )}
                  </Pressable>
                ))}
              </HStack>
            </VStack>
          )}

          {/* Notifications Step */}
          {step === 'notifications' && (
            <VStack space={4}>
              <Heading size="xl" textAlign="center" color="slate.900">
                {t('onboarding:setupWizard.notifications.title')}
              </Heading>
              <Box bg="white" rounded="lg" p={4} shadow={1}>
                <HStack
                  justifyContent="space-between"
                  alignItems="center"
                  mb={3}
                >
                  <VStack flex={1}>
                    <Text fontWeight="bold" color="slate.900">
                      {t('onboarding:setupWizard.notifications.enableLabel')}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      {t('onboarding:setupWizard.notifications.enableDescription')}
                    </Text>
                  </VStack>
                  <Switch
                    isChecked={notificationsEnabled}
                    onToggle={setNotificationsEnabled}
                    colorScheme="purple"
                  />
                </HStack>
              </Box>

              {notificationsEnabled && (
                <Box
                  bg="blue.50"
                  rounded="lg"
                  p={4}
                  borderLeftWidth={4}
                  borderLeftColor="blue.500"
                >
                  <Text fontWeight="bold" color="slate.900" mb={3}>
                    {t('onboarding:setupWizard.notifications.timezoneLabel')}
                  </Text>
                  <ScrollView maxH="40" mb={3}>
                    <VStack space={2}>
                      {timezones.slice(0, 10).map(tz => (
                        <Pressable
                          key={tz}
                          px={3}
                          py={2}
                          rounded="lg"
                          bg={timezone === tz ? 'purple.500' : 'white'}
                          onPress={() => setTimezone(tz)}
                        >
                          <Text
                            fontSize="sm"
                            color={timezone === tz ? 'white' : 'slate.900'}
                            fontWeight={timezone === tz ? 'bold' : '600'}
                          >
                            {tz}
                          </Text>
                        </Pressable>
                      ))}
                    </VStack>
                  </ScrollView>
                  <Text fontSize="xs" color="blue.700" fontWeight="600">
                    {t('onboarding:setupWizard.notifications.timezoneHelp')}
                  </Text>
                </Box>
              )}
            </VStack>
          )}

          {/* Complete Step */}
          {step === 'complete' && (
            <VStack space={6} alignItems="center">
              <Box
                w={24}
                h={24}
                bg="green.100"
                rounded="full"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize="6xl">🎉</Text>
              </Box>
              <VStack space={3} alignItems="center">
                <Heading size="2xl" textAlign="center" color="slate.900">
                  {t('onboarding:setupWizard.complete.title')}
                </Heading>
                <Text fontSize="md" textAlign="center" color="gray.600">
                  {t('onboarding:setupWizard.complete.description')}
                </Text>
              </VStack>

              <Box bg="gray.100" rounded="lg" p={4} w="full">
                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontWeight="600" color="slate.900">
                      {t('onboarding:setupWizard.complete.languageLabel')}
                    </Text>
                    <Text color="slate.900" fontWeight="bold">
                      {language.toUpperCase()}
                    </Text>
                  </HStack>
                  <HStack justifyContent="space-between">
                    <Text fontWeight="600" color="slate.900">
                      {t('onboarding:setupWizard.complete.themeLabel')}
                    </Text>
                    <Text color="slate.900" fontWeight="bold">
                      {t('onboarding:setupWizard.theme.modeLabel', { mode: theme })}
                    </Text>
                  </HStack>
                  <HStack justifyContent="space-between">
                    <Text fontWeight="600" color="slate.900">
                      {t('onboarding:setupWizard.complete.notificationsLabel')}
                    </Text>
                    <Text color="slate.900" fontWeight="bold">
                      {notificationsEnabled
                        ? t('onboarding:setupWizard.complete.enabled')
                        : t('onboarding:setupWizard.complete.disabled')}
                    </Text>
                  </HStack>
                </VStack>
              </Box>
            </VStack>
          )}
        </VStack>
      </ScrollView>

      {/* Navigation Buttons */}
      <Box
        bg="white"
        borderTopWidth={1}
        borderTopColor="gray.200"
        px={4}
        py={4}
      >
        <HStack space={3}>
          {stepIndex > 0 && (
            <Button
              flex={1}
              variant="outline"
              borderColor="gray.400"
              onPress={handlePrev}
              _text={{ color: 'slate.900', fontWeight: 'bold' }}
            >
              {t('onboarding:setupWizard.buttons.back')}
            </Button>
          )}
          <Button
            flex={1}
            bg={step === 'complete' ? 'green.500' : 'purple.500'}
            onPress={step === 'complete' ? handleComplete : handleNext}
            _pressed={{ bg: step === 'complete' ? 'green.600' : 'purple.600' }}
          >
            <Text color="white" fontWeight="bold">
              {step === 'complete'
                ? t('onboarding:setupWizard.buttons.startUsing')
                : t('onboarding:setupWizard.buttons.continue')}
            </Text>
          </Button>
        </HStack>
      </Box>
    </SafeAreaView>
  );
}
