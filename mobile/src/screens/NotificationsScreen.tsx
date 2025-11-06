import React from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const { t } = useI18n();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <HStack
        px={4}
        py={4}
        alignItems="center"
        justifyContent="space-between"
        bg="white"
        shadow={2}
      >
        <Button
          variant="ghost"
          size="sm"
          onPress={() => navigation.goBack()}
          leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          borderRadius="xl"
        >
          {t('settings:notificationsPlaceholder.back', 'Back')}
        </Button>
        <Heading size="lg" color="magical.purple">
          {t('settings:notificationsPlaceholder.title', 'Notifications')}
        </Heading>
        <Box w={16} />
      </HStack>
      <ScrollView flex={1} px={4} py={6}>
        <VStack space={6} alignItems="center">
          <Box
            w={32}
            h={32}
            bg={{
              linearGradient: {
                colors: ['#8B5CF6', '#3B82F6'],
                start: [0, 0],
                end: [1, 1],
              },
            }}
            borderRadius="3xl"
            alignItems="center"
            justifyContent="center"
            shadow={8}
          >
            <Ionicons name="notifications" size={64} color="white" />
          </Box>
          <VStack space={4} alignItems="center">
            <Heading size="2xl" color="magical.purple">
              {t('settings:notificationsPlaceholder.title', 'Notifications')}
            </Heading>
            <Text textAlign="center" color="gray.600" lineHeight="md">
              {t('settings:notificationsPlaceholder.description', 'Tabs (All/Pending/Redeemed), swipe actions, and real-time family updates!')}
            </Text>
            <VStack space={2} alignItems="center">
              <Ionicons name="sparkles" size={24} color="#8B5CF6" />
              <Text fontSize="sm" fontWeight="medium" color="magical.purple">
                {t('settings:notificationsPlaceholder.comingSoon', 'Coming Soon')}
              </Text>
              <Ionicons name="sparkles" size={24} color="#8B5CF6" />
            </VStack>
            <Button
              variant="magical"
              borderRadius="xl"
              onPress={() => navigation.goBack()}
              leftIcon={<Ionicons name="sparkles" size={16} color="white" />}
            >
              {t('settings:notificationsPlaceholder.goBackButton', 'Go Back to Adventure')}
            </Button>
          </VStack>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}

export function AnalyticsScreen() {
  const navigation = useNavigation();
  const { t } = useI18n();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <HStack
        px={4}
        py={4}
        alignItems="center"
        justifyContent="space-between"
        bg="white"
        shadow={2}
      >
        <Button
          variant="ghost"
          size="sm"
          onPress={() => navigation.goBack()}
          leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          borderRadius="xl"
        >
          {t('settings:notificationsPlaceholder.back', 'Back')}
        </Button>
        <Heading size="lg" color="magical.blue">
          {t('settings:notificationsPlaceholder.analyticsTitle', 'Family Analytics')}
        </Heading>
        <Box w={16} />
      </HStack>
      <ScrollView flex={1} px={4} py={6}>
        <VStack space={6} alignItems="center">
          <Box
            w={32}
            h={32}
            bg={{
              linearGradient: {
                colors: ['#3B82F6', '#8B5CF6'],
                start: [0, 0],
                end: [1, 1],
              },
            }}
            borderRadius="3xl"
            alignItems="center"
            justifyContent="center"
            shadow={8}
          >
            <Ionicons name="bar-chart" size={64} color="white" />
          </Box>
          <VStack space={4} alignItems="center">
            <Heading size="2xl" color="magical.blue">
              {t('settings:notificationsPlaceholder.analyticsTitle', 'Family Analytics')}
            </Heading>
            <Text textAlign="center" color="gray.600" lineHeight="md">
              {t('settings:notificationsPlaceholder.analyticsDescription', 'Cards with metrics (quests done, tickets earned, streaks) and beautiful progress visualization!')}
            </Text>
            <VStack space={2} alignItems="center">
              <Ionicons name="sparkles" size={24} color="#3B82F6" />
              <Text fontSize="sm" fontWeight="medium" color="magical.blue">
                {t('settings:notificationsPlaceholder.comingSoon', 'Coming Soon')}
              </Text>
              <Ionicons name="sparkles" size={24} color="#3B82F6" />
            </VStack>
            <Button
              variant="magical"
              borderRadius="xl"
              onPress={() => navigation.goBack()}
              leftIcon={<Ionicons name="sparkles" size={16} color="white" />}
            >
              {t('settings:notificationsPlaceholder.goBackButton', 'Go Back to Adventure')}
            </Button>
          </VStack>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
