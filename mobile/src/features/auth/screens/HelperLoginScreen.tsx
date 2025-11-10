/**
 * HelperLoginScreen.tsx
 *
 * Migrated from: src/pages/HelperLogin.tsx
 * Feature: auth
 */

import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  Icon,
  Badge,
  Avatar,
  Pressable,
  Spinner,
  useToast,
  ScrollView,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

// Helper type definition
interface HouseholdHelper {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  availability: string[];
  preferredLanguage: string;
  startDate: Date;
  isActive: boolean;
  specialties: string[];
  email?: string;
  phone?: string;
}

// Mock helpers data for login
const availableHelpers: HouseholdHelper[] = [
  {
    id: 'helper-1',
    name: 'Maria Gonzalez',
    initials: 'MG',
    color: '#4299E1',
    role: 'Housekeeper',
    availability: ['monday', 'tuesday', 'wednesday', 'friday'],
    preferredLanguage: 'Spanish',
    startDate: new Date('2024-01-15'),
    isActive: true,
    specialties: ['cleaning', 'laundry', 'cooking'],
    email: 'maria@example.com',
    phone: '+1 (555) 123-4567',
  },
  {
    id: 'helper-2',
    name: 'David Kim',
    initials: 'DK',
    color: '#48BB78',
    role: 'House Manager',
    availability: ['tuesday', 'thursday', 'saturday', 'sunday'],
    preferredLanguage: 'English',
    startDate: new Date('2024-02-01'),
    isActive: true,
    specialties: ['laundry', 'maintenance', 'cooking'],
  },
  {
    id: 'helper-3',
    name: 'Elena Rodriguez',
    initials: 'ER',
    color: '#9F7AEA',
    role: 'Babysitter',
    availability: ['monday', 'wednesday', 'friday', 'saturday'],
    preferredLanguage: 'English',
    startDate: new Date('2024-03-10'),
    isActive: true,
    specialties: ['childcare', 'cooking'],
  },
];

export default function HelperLoginScreen() {
  const { t } = useI18n();
  const toast = useToast();
  const [selectedHelper, setSelectedHelper] = useState<string>('');
  const [accessCode, setAccessCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!selectedHelper) {
      setError(t('auth:helper.selectProfile', 'Please select your profile'));
      return;
    }

    if (!accessCode) {
      setError(t('auth:helper.enterCode', 'Please enter your access code'));
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Simulate access code validation (in real app, this would be server-side)
      const isValidCode = accessCode === '1234' || accessCode === 'demo'; // Demo codes

      if (!isValidCode) {
        setError(t('auth:helper.invalidCode', 'Invalid access code. Please try again.'));
        setIsLoading(false);
        return;
      }

      // Simulate login
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.show({
        title: t('auth:helper.loginSuccess', 'Login Successful'),
        description: t('auth:helper.welcome', 'Welcome back!'),
        duration: 3000,
      });

      // Redirect to helper dashboard
      router.push('/helper-dashboard');
    } catch (err) {
      setError(t('auth:helper.loginError', 'An error occurred during login. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const HelperCard = ({ helper }: { helper: HouseholdHelper }) => {
    const isSelected = selectedHelper === helper.id;

    return (
      <Pressable onPress={() => setSelectedHelper(helper.id)} mb={3}>
        <Box
          p={4}
          borderWidth={2}
          borderColor={isSelected ? 'primary.500' : 'gray.200'}
          bg={isSelected ? 'primary.50' : 'white'}
          rounded="lg"
          shadow={isSelected ? '3' : '1'}
        >
          <HStack space={4} alignItems="center">
            <Avatar bg={helper.color} size="md">
              <Text color="white" fontWeight="bold">
                {helper.initials}
              </Text>
            </Avatar>

            <VStack flex={1}>
              <HStack alignItems="center" justifyContent="space-between">
                <Heading size="sm">{helper.name}</Heading>
                {isSelected && (
                  <Icon as={Ionicons} name="checkmark-circle" size="md" color="primary.500" />
                )}
              </HStack>

              <Badge colorScheme="blue" alignSelf="flex-start" mb={2}>
                {helper.role}
              </Badge>

              <HStack space={1} alignItems="center" mb={1}>
                <Icon as={Ionicons} name="time-outline" size="xs" color="gray.500" />
                <Text fontSize="xs" color="gray.600">
                  {t('auth:helper.available', 'Available')}: {helper.availability.join(', ')}
                </Text>
              </HStack>

              <HStack space={1} flexWrap="wrap">
                {helper.specialties.slice(0, 3).map((specialty) => (
                  <Badge key={specialty} variant="subtle" colorScheme="gray" mb={1}>
                    {specialty}
                  </Badge>
                ))}
                {helper.specialties.length > 3 && (
                  <Badge variant="subtle" colorScheme="gray">
                    +{helper.specialties.length - 3}
                  </Badge>
                )}
              </HStack>
            </VStack>
          </HStack>
        </Box>
      </Pressable>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView bg="gray.50" contentContainerStyle={{ flexGrow: 1 }}>
        <VStack space={6} p={4} pb={8}>
          {/* Header */}
          <Box bg="white" p={6} rounded="lg" shadow="2" mt={4}>
            <HStack space={3} alignItems="center" mb={4}>
              <Box
                w={12}
                h={12}
                bg="primary.500"
                rounded="xl"
                alignItems="center"
                justifyContent="center"
              >
                <Icon as={Ionicons} name="sparkles" size="lg" color="white" />
              </Box>
              <Heading size="lg">NestQuest</Heading>
            </HStack>

            <Heading size="md" mb={2}>
              ✨ {t('auth:helper.title', 'Welcome, Helper!')}
            </Heading>
            <Text color="gray.600">
              {t(
                'auth:helper.subtitle',
                'Select your profile and enter your access code to view your assigned tasks'
              )}
            </Text>
          </Box>

          {/* Helper Selection */}
          <Box bg="white" p={6} rounded="lg" shadow="2">
            <HStack space={2} alignItems="center" mb={4}>
              <Icon as={Ionicons} name="people" size="md" color="primary.500" />
              <Heading size="sm">
                {t('auth:helper.selectProfileTitle', 'Select Your Profile')}
              </Heading>
            </HStack>

            <VStack space={3}>
              {availableHelpers
                .filter((helper) => helper.isActive)
                .map((helper) => (
                  <HelperCard key={helper.id} helper={helper} />
                ))}
            </VStack>
          </Box>

          {/* Access Code & Login */}
          <Box bg="white" p={6} rounded="lg" shadow="2">
            <HStack space={2} alignItems="center" mb={4}>
              <Icon as={Ionicons} name="shield-checkmark" size="md" color="primary.500" />
              <Heading size="sm">{t('auth:helper.accessCode', 'Access Code')}</Heading>
            </HStack>

            <VStack space={4}>
              <Box>
                <Text fontSize="sm" fontWeight="medium" mb={2}>
                  {t('auth:helper.enterCodeLabel', 'Enter your 4-digit access code')}
                </Text>
                <HStack space={2} alignItems="center">
                  <Input
                    flex={1}
                    type={showCode ? 'text' : 'password'}
                    placeholder="••••"
                    value={accessCode}
                    onChangeText={(text) => {
                      setAccessCode(text);
                      setError('');
                    }}
                    maxLength={4}
                    keyboardType="number-pad"
                    isInvalid={!!error}
                    _focus={{
                      borderColor: 'primary.500',
                      bg: 'white',
                    }}
                  />
                  <Button
                    variant="ghost"
                    onPress={() => setShowCode(!showCode)}
                    p={2}
                  >
                    <Icon
                      as={Ionicons}
                      name={showCode ? 'eye-off' : 'eye'}
                      size="md"
                      color="gray.500"
                    />
                  </Button>
                </HStack>
                {error && (
                  <Text fontSize="sm" color="error.500" mt={2}>
                    {error}
                  </Text>
                )}
              </Box>

              <Button
                onPress={handleLogin}
                isDisabled={!selectedHelper || !accessCode || isLoading}
                isLoading={isLoading}
                isLoadingText={t('auth:helper.loggingIn', 'Logging in...')}
                leftIcon={
                  !isLoading ? <Icon as={Ionicons} name="log-in" size="sm" /> : undefined
                }
              >
                {t('auth:helper.accessDashboard', 'Access Dashboard')}
              </Button>
            </VStack>
          </Box>

          {/* Security Notice */}
          <Box bg="blue.50" p={6} rounded="lg" borderWidth={1} borderColor="blue.200">
            <HStack space={3} alignItems="flex-start" mb={3}>
              <Icon as={Ionicons} name="lock-closed" size="md" color="blue.600" />
              <VStack flex={1}>
                <Heading size="xs" color="blue.800" mb={2}>
                  {t('auth:helper.security.title', 'Security & Privacy')}
                </Heading>
                <VStack space={1}>
                  <Text fontSize="sm" color="blue.700">
                    • {t('auth:helper.security.point1', 'Your access is limited to assigned tasks only')}
                  </Text>
                  <Text fontSize="sm" color="blue.700">
                    • {t('auth:helper.security.point2', 'Family information is protected and confidential')}
                  </Text>
                  <Text fontSize="sm" color="blue.700">
                    • {t('auth:helper.security.point3', 'Contact the family if you\'ve forgotten your access code')}
                  </Text>
                  <Text fontSize="sm" color="blue.700">
                    • {t('auth:helper.security.point4', 'Log out when finished to keep data secure')}
                  </Text>
                </VStack>
              </VStack>
            </HStack>
          </Box>

          {/* Demo Notice */}
          <Box bg="amber.50" p={6} rounded="lg" borderWidth={1} borderColor="amber.300">
            <HStack space={3} alignItems="flex-start">
              <Icon as={Ionicons} name="information-circle" size="md" color="amber.600" />
              <VStack flex={1}>
                <Heading size="xs" color="amber.800" mb={2}>
                  {t('auth:helper.demo.title', 'Demo Mode')}
                </Heading>
                <Text fontSize="sm" color="amber.700">
                  {t(
                    'auth:helper.demo.description',
                    'Use access code 1234 or demo to try the system'
                  )}
                </Text>
              </VStack>
            </HStack>
          </Box>

          {/* Family Access Link */}
          <Button
            variant="ghost"
            onPress={() => router.push('/tasks')}
            leftIcon={<Icon as={Ionicons} name="home" size="sm" />}
          >
            {t('auth:helper.familyAccess', 'Family Member? Access Family Dashboard')}
          </Button>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
