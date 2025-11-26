/**
 * Daily Briefing Tab
 *
 * Morning and evening briefings with actionable insights.
 * Helps users stay on top of their mental load without constant checking.
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  RefreshControl,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Badge,
  Text,
  Button,
  Icon,
  Fab,
  Center,
  useToast,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectCurrentBriefing,
  selectBriefingSettings,
  selectNextScheduled,
  generateBriefing,
  markBriefingAsRead,
  scheduleDelivery,
} from '@/features/briefing/store/dailyBriefingSlice';
import { BriefingCard } from '@/features/briefing/components/BriefingCard';
import { BriefingVariant } from '@/features/briefing/types';
import { router } from '@/utils/navigation';
import * as Notifications from 'expo-notifications';

export default function DailyBriefScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const currentBriefing = useAppSelector(selectCurrentBriefing);
  const settings = useAppSelector(selectBriefingSettings);
  const nextScheduled = useAppSelector(selectNextScheduled);

  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  // Determine current variant based on time
  const currentHour = new Date().getHours();
  const variant: BriefingVariant = currentHour < 12 ? 'morning' : 'evening';

  // Auto-generate briefing if needed
  useEffect(() => {
    if (!currentBriefing && settings.enabled) {
      handleGenerateBriefing();
    }
  }, []);

  // Mark as read when viewed
  useEffect(() => {
    if (currentBriefing && !currentBriefing.readStatus) {
      dispatch(markBriefingAsRead(currentBriefing.id));
    }
  }, [currentBriefing?.id]);

  const handleGenerateBriefing = useCallback(async () => {
    setIsLoading(true);
    try {
      // TODO: Get actual user and family IDs from auth state
      await dispatch(generateBriefing({
        userId: 'current-user-id',
        familyId: 'current-family-id',
        variant,
      })).unwrap();

      toast.show({
        description: t('briefing.generated'),
        duration: 2000,
      });
    } catch (error) {
      toast.show({
        description: `${t('briefing.error.generation')}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  }, [variant]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await handleGenerateBriefing();
    setIsRefreshing(false);
  }, [handleGenerateBriefing]);

  const toggleSectionExpanded = (sectionId: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const handleScheduleNotifications = async () => {
    try {
      // Request notification permissions
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          t('briefing.permissions.title'),
          t('briefing.permissions.message')
        );
        return;
      }

      // Schedule notifications for both morning and evening if enabled
      if (settings.enableMorningBriefing) {
        await dispatch(scheduleDelivery({
          time: settings.deliveryTime,
          userId: 'current-user-id',
        })).unwrap();
      }

      if (settings.enableEveningBriefing && settings.eveningDeliveryTime) {
        await dispatch(scheduleDelivery({
          time: settings.eveningDeliveryTime,
          userId: 'current-user-id',
        })).unwrap();
      }

      toast.show({
        description: t('briefing.scheduled'),
        duration: 2000,
      });
    } catch (error) {
      toast.show({
        description: t('briefing.error.scheduling'),
        duration: 3000,
      });
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      default:
        return 'success';
    }
  };

  const getVariantIcon = () => {
    return variant === 'morning' ? 'weather-sunny' : 'weather-night';
  };

  if (!settings.enabled) {
    return (
      <Center flex={1} px={4}>
        <Icon
          as={MaterialCommunityIcons}
          name="bell-off-outline"
          size={20}
          color="muted.400"
          mb={4}
        />
        <Heading size="md" mb={2}>
          {t('briefing.disabled.title')}
        </Heading>
        <Text textAlign="center" mb={4}>
          {t('briefing.disabled.message')}
        </Text>
        <Button
          onPress={() => router.push('/settings/briefing')}
          startIcon={<Icon as={MaterialCommunityIcons} name="cog" size={5} />}
        >
          {t('briefing.settings')}
        </Button>
      </Center>
    );
  }

  if (isLoading && !currentBriefing) {
    return (
      <Center flex={1}>
        <ActivityIndicator size="large" />
        <Text mt={4}>{t('briefing.generating')}</Text>
      </Center>
    );
  }

  return (
    <>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <VStack space={4} p={4}>
          {/* Header */}
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <HStack alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name={getVariantIcon()}
                  size={6}
                  color={variant === 'morning' ? 'warning.500' : 'info.500'}
                  mr={2}
                />
                <Heading size="lg">
                  {variant === 'morning'
                    ? t('briefing.title.morning')
                    : t('briefing.title.evening')}
                </Heading>
              </HStack>
              {currentBriefing && (
                <Text fontSize="xs" color="muted.500">
                  {t('briefing.generatedAt', {
                    time: new Date(currentBriefing.generatedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  })}
                </Text>
              )}
            </VStack>
            {currentBriefing && (
              <Badge
                colorScheme={getPriorityColor(currentBriefing.priority)}
                variant="subtle"
                rounded="full"
              >
                {currentBriefing.priority}
              </Badge>
            )}
          </HStack>

          {/* Estimated Read Time */}
          {currentBriefing && currentBriefing.estimatedReadTime && (
            <HStack
              bg="info.50"
              p={2}
              rounded="md"
              alignItems="center"
              _dark={{ bg: 'info.900' }}
            >
              <Icon
                as={MaterialCommunityIcons}
                name="clock-outline"
                size={4}
                color="info.600"
                mr={2}
              />
              <Text fontSize="sm" color="info.600" _dark={{ color: 'info.300' }}>
                {t('briefing.readTime', { minutes: currentBriefing.estimatedReadTime })}
              </Text>
            </HStack>
          )}

          {/* Briefing Content */}
          {currentBriefing ? (
            <>
              {currentBriefing.sections.map((section) => (
                <BriefingCard
                  key={section.id}
                  section={section}
                  expanded={expandedSections.has(section.id) || expandedSections.size === 0}
                  onToggleExpand={() => toggleSectionExpanded(section.id)}
                />
              ))}

              {/* No sections available */}
              {currentBriefing.sections.length === 0 && (
                <Center py={8}>
                  <Icon
                    as={MaterialCommunityIcons}
                    name="checkbox-marked-circle-outline"
                    size={16}
                    color="success.500"
                    mb={4}
                  />
                  <Heading size="md" mb={2}>
                    {t('briefing.allClear.title')}
                  </Heading>
                  <Text textAlign="center" color="muted.500">
                    {t('briefing.allClear.message')}
                  </Text>
                </Center>
              )}
            </>
          ) : (
            <Center py={8}>
              <Text>{t('briefing.noBriefing')}</Text>
              <Button
                mt={4}
                onPress={handleGenerateBriefing}
                startIcon={
                  <Icon as={MaterialCommunityIcons} name="refresh" size={5} />
                }
              >
                {t('briefing.generate')}
              </Button>
            </Center>
          )}

          {/* Next Scheduled */}
          {nextScheduled && (
            <Box
              bg="muted.100"
              p={3}
              rounded="md"
              _dark={{ bg: 'muted.800' }}
            >
              <HStack alignItems="center">
                <Icon
                  as={MaterialCommunityIcons}
                  name="bell-outline"
                  size={5}
                  color="muted.500"
                  mr={2}
                />
                <Text fontSize="sm" color="muted.600">
                  {t('briefing.nextScheduled', {
                    time: new Date(nextScheduled).toLocaleString(),
                  })}
                </Text>
              </HStack>
            </Box>
          )}
        </VStack>
      </ScrollView>

      {/* FAB Menu */}
      <Fab
        renderInPortal={false}
        shadow={2}
        size="sm"
        icon={<Icon as={MaterialCommunityIcons} name="dots-vertical" size={5} color="white" />}
        onPress={() => {}}
        position="absolute"
        bottom={4}
        right={4}
        label={
          <HStack space={2}>
            <Button
              size="sm"
              variant="solid"
              onPress={() => router.push('/briefing/history')}
              leftIcon={<Icon as={MaterialCommunityIcons} name="history" size={4} />}
            >
              {t('briefing.history')}
            </Button>
            <Button
              size="sm"
              variant="solid"
              onPress={() => router.push('/settings/briefing')}
              leftIcon={<Icon as={MaterialCommunityIcons} name="cog" size={4} />}
            >
              {t('briefing.settings')}
            </Button>
            {!nextScheduled && (
              <Button
                size="sm"
                variant="solid"
                colorScheme="warning"
                onPress={handleScheduleNotifications}
                leftIcon={<Icon as={MaterialCommunityIcons} name="bell" size={4} />}
              >
                {t('briefing.schedule')}
              </Button>
            )}
          </HStack>
        }
      />
    </>
  );
}