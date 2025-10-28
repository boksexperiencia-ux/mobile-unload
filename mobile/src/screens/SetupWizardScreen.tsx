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
import { useNavigation } from '@react-navigation/native';
import {
  getAvailableLanguages,
  getAvailableTimezones,
} from '../features/settings/services/settingsService';
import type { Language, Theme } from '../types/settings';

type Step = 'welcome' | 'language' | 'theme' | 'notifications' | 'complete';

const STEPS: Array<{ id: Step; title: string; icon: string }> = [
  { id: 'welcome', title: 'Welcome', icon: '👋' },
  { id: 'language', title: 'Language', icon: '🌍' },
  { id: 'theme', title: 'Theme', icon: '🎨' },
  { id: 'notifications', title: 'Notifications', icon: '🔔' },
  { id: 'complete', title: 'Complete', icon: '🎉' },
];

export default function SetupWizardScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const [step, setStep] = useState<Step>('welcome');
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('Play');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [timezone, setTimezone] = useState('America/New_York');
  const [languages] = useState(getAvailableLanguages());
  const [timezones] = useState(getAvailableTimezones());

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
      toast.show({ description: 'Welcome to NestQuest!', duration: 2000 });
      navigation.navigate('Home');
    } catch (error) {
      toast.show({ description: 'Failed to complete setup' });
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
            NestQuest Setup
          </Heading>
          <Text fontSize="sm" fontWeight="bold" color="purple.600">
            {stepIndex + 1} of {STEPS.length}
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
                  Let's Get Started!
                </Heading>
                <Text fontSize="md" textAlign="center" color="gray.600">
                  We'll set up your profile in just a few quick steps. This
                  should take less than 2 minutes.
                </Text>
              </VStack>
              <VStack space={2} alignItems="flex-start">
                <HStack space={2} alignItems="flex-start">
                  <Text color="green.500" fontWeight="bold">
                    ✓
                  </Text>
                  <Text color="gray.700">Choose your preferred language</Text>
                </HStack>
                <HStack space={2} alignItems="flex-start">
                  <Text color="green.500" fontWeight="bold">
                    ✓
                  </Text>
                  <Text color="gray.700">
                    Select your theme (Professional or Playful)
                  </Text>
                </HStack>
                <HStack space={2} alignItems="flex-start">
                  <Text color="green.500" fontWeight="bold">
                    ✓
                  </Text>
                  <Text color="gray.700">Configure notifications</Text>
                </HStack>
              </VStack>
            </VStack>
          )}

          {/* Language Step */}
          {step === 'language' && (
            <VStack space={4}>
              <Heading size="xl" textAlign="center" color="slate.900">
                🌍 Choose Your Language
              </Heading>
              <Text textAlign="center" color="gray.600" mb={2}>
                Select the language you'd like to use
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
                🎨 Choose Your Theme
              </Heading>
              <Text textAlign="center" color="gray.600" mb={2}>
                Pick a theme that matches your style
              </Text>
              <HStack space={3}>
                {(['Pro', 'Play'] as const).map(t => (
                  <Pressable key={t} flex={1} onPress={() => setTheme(t)}>
                    {({ isPressed }) => (
                      <Box
                        p={4}
                        rounded="lg"
                        bg={
                          theme === t
                            ? t === 'Pro'
                              ? 'blue.100'
                              : 'purple.100'
                            : 'white'
                        }
                        borderWidth={theme === t ? 2 : 0}
                        borderColor={t === 'Pro' ? 'blue.500' : 'purple.500'}
                        shadow={1}
                        alignItems="center"
                        opacity={isPressed ? 0.8 : 1}
                      >
                        <Text fontSize="3xl" mb={2}>
                          {t === 'Pro' ? '💼' : '🎮'}
                        </Text>
                        <Text fontWeight="bold" color="slate.900" fontSize="sm">
                          {t} Mode
                        </Text>
                        <Text fontSize="xs" color="gray.600" mt={1}>
                          {t === 'Pro' ? 'Professional' : 'Playful'}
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
                🔔 Notifications
              </Heading>
              <Box bg="white" rounded="lg" p={4} shadow={1}>
                <HStack
                  justifyContent="space-between"
                  alignItems="center"
                  mb={3}
                >
                  <VStack flex={1}>
                    <Text fontWeight="bold" color="slate.900">
                      Enable Notifications
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      Get alerts for tasks, events, and more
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
                    Select Timezone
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
                    Helps us send notifications at the right time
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
                  You're All Set!
                </Heading>
                <Text fontSize="md" textAlign="center" color="gray.600">
                  Your profile is ready. Let's explore NestQuest together!
                </Text>
              </VStack>

              <Box bg="gray.100" rounded="lg" p={4} w="full">
                <VStack space={2}>
                  <HStack justifyContent="space-between">
                    <Text fontWeight="600" color="slate.900">
                      Language:
                    </Text>
                    <Text color="slate.900" fontWeight="bold">
                      {language.toUpperCase()}
                    </Text>
                  </HStack>
                  <HStack justifyContent="space-between">
                    <Text fontWeight="600" color="slate.900">
                      Theme:
                    </Text>
                    <Text color="slate.900" fontWeight="bold">
                      {theme} Mode
                    </Text>
                  </HStack>
                  <HStack justifyContent="space-between">
                    <Text fontWeight="600" color="slate.900">
                      Notifications:
                    </Text>
                    <Text color="slate.900" fontWeight="bold">
                      {notificationsEnabled ? 'Enabled' : 'Disabled'}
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
              Back
            </Button>
          )}
          <Button
            flex={1}
            bg={step === 'complete' ? 'green.500' : 'purple.500'}
            onPress={step === 'complete' ? handleComplete : handleNext}
            _pressed={{ bg: step === 'complete' ? 'green.600' : 'purple.600' }}
          >
            <Text color="white" fontWeight="bold">
              {step === 'complete' ? 'Start Using NestQuest' : 'Continue'}
            </Text>
          </Button>
        </HStack>
      </Box>
    </SafeAreaView>
  );
}
