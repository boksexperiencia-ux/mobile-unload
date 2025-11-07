import React, { useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Pressable,
  Icon,
  Badge,
  ScrollView,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface TimelineEvent {
  id: string;
  type: 'level_up' | 'achievement' | 'avatar_change' | 'milestone' | 'joined';
  title: string;
  description: string;
  date: Date;
  icon: string;
  iconColor: string;
  metadata?: {
    level?: number;
    achievementId?: string;
    [key: string]: any;
  };
}

interface OnThisDayWidgetProps {
  events: TimelineEvent[];
  mode?: 'pro' | 'play';
  onEventPress?: (event: TimelineEvent) => void;
  onViewAllPress?: () => void;
  maxEvents?: number;
}

/**
 * OnThisDayWidget Component
 *
 * Compact widget displaying "On This Day" memories - events that happened
 * on the same date in previous years. Can be embedded in ProfileScreen or dashboard.
 *
 * Features:
 * - Shows events from same day in previous years
 * - Compact design for embedding
 * - Event cards with icons and metadata
 * - Years ago display
 * - View all button
 * - Pro/Play mode styling
 * - Full i18n support
 * - Optional navigation on tap
 */
export function OnThisDayWidget({
  events,
  mode = 'pro',
  onEventPress,
  onViewAllPress,
  maxEvents = 3,
}: OnThisDayWidgetProps) {
  const { t } = useI18n();

  /**
   * Filter events for "On This Day"
   */
  const onThisDayEvents = useMemo(() => {
    const today = new Date();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();

    return events
      .filter((event) => {
        const eventDate = new Date(event.date);
        return (
          eventDate.getMonth() === todayMonth &&
          eventDate.getDate() === todayDate &&
          eventDate.getFullYear() !== today.getFullYear()
        );
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, maxEvents);
  }, [events, maxEvents]);

  /**
   * Calculate years ago
   */
  const getYearsAgo = (date: Date): number => {
    return new Date().getFullYear() - new Date(date).getFullYear();
  };

  /**
   * Get icon color scheme
   */
  const getIconColorScheme = (color: string): string => {
    return color.split('.')[0];
  };

  /**
   * Render event card
   */
  const renderEvent = (event: TimelineEvent) => {
    const yearsAgo = getYearsAgo(event.date);

    return (
      <Pressable
        key={event.id}
        onPress={() => onEventPress?.(event)}
        disabled={!onEventPress}
      >
        <Box
          bg={mode === 'play' ? 'primary.50' : 'white'}
          p={3}
          borderRadius={mode === 'play' ? 12 : 8}
          borderWidth={1}
          borderColor={mode === 'play' ? 'primary.200' : 'gray.200'}
          mb={2}
        >
          <HStack space={3} alignItems="center">
            {/* Icon */}
            <Box
              w="40px"
              h="40px"
              borderRadius="full"
              bg={event.iconColor}
              alignItems="center"
              justifyContent="center"
            >
              <Icon
                as={MaterialIcons}
                name={event.icon}
                size="sm"
                color="white"
              />
            </Box>

            {/* Content */}
            <VStack flex={1} space={0.5}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text
                  fontSize="sm"
                  fontWeight="600"
                  color={mode === 'play' ? 'primary.800' : 'gray.800'}
                  flex={1}
                  numberOfLines={1}
                >
                  {event.title}
                </Text>
                <Badge
                  colorScheme={mode === 'play' ? 'warning' : getIconColorScheme(event.iconColor)}
                  variant="subtle"
                  fontSize="xs"
                >
                  {t('profile:history.yearsAgo', { count: yearsAgo })}
                </Badge>
              </HStack>

              <Text
                fontSize="xs"
                color={mode === 'play' ? 'primary.600' : 'gray.600'}
                numberOfLines={2}
              >
                {event.description}
              </Text>

              {/* Metadata */}
              {event.type === 'level_up' && event.metadata?.level && (
                <HStack space={1} alignItems="center" mt={1}>
                  <Icon
                    as={MaterialIcons}
                    name="stars"
                    size="xs"
                    color={event.iconColor}
                  />
                  <Text fontSize="xs" color={event.iconColor} fontWeight="600">
                    {t('profile:history.level', { level: event.metadata.level })}
                  </Text>
                </HStack>
              )}
            </VStack>
          </HStack>
        </Box>
      </Pressable>
    );
  };

  // If no events, don't render widget
  if (onThisDayEvents.length === 0) {
    return null;
  }

  return (
    <Box
      bg={mode === 'play' ? 'blue.50' : 'white'}
      borderRadius={mode === 'play' ? 16 : 8}
      p={mode === 'play' ? 4 : 3}
      shadow={mode === 'play' ? 2 : 1}
    >
      <VStack space={3}>
        {/* Header */}
        <HStack justifyContent="space-between" alignItems="center">
          <HStack space={2} alignItems="center">
            <Icon
              as={MaterialIcons}
              name="history"
              color={mode === 'play' ? 'blue.600' : 'blue.500'}
              size={mode === 'play' ? 'lg' : 'md'}
            />
            <Text
              fontSize={mode === 'play' ? 'lg' : 'md'}
              fontWeight="bold"
              color={mode === 'play' ? 'blue.800' : 'gray.800'}
            >
              {t('profile:onThisDay.title', 'On This Day')}
            </Text>
          </HStack>

          {onViewAllPress && (
            <Pressable onPress={onViewAllPress}>
              <HStack space={1} alignItems="center">
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  color={mode === 'play' ? 'blue.600' : 'primary.600'}
                >
                  {t('profile:onThisDay.viewAll', 'View All')}
                </Text>
                <Icon
                  as={MaterialIcons}
                  name="chevron-right"
                  size="sm"
                  color={mode === 'play' ? 'blue.600' : 'primary.600'}
                />
              </HStack>
            </Pressable>
          )}
        </HStack>

        {/* Subtitle */}
        <Text
          fontSize="xs"
          color={mode === 'play' ? 'blue.600' : 'gray.600'}
        >
          {t(
            'profile:onThisDay.description',
            'Memories from this day in your NestQuest journey'
          )}
        </Text>

        {/* Events list */}
        <VStack space={0}>
          {onThisDayEvents.map((event) => renderEvent(event))}
        </VStack>

        {/* Footer note if more events exist */}
        {events.filter((e) => {
          const today = new Date();
          const eventDate = new Date(e.date);
          return (
            eventDate.getMonth() === today.getMonth() &&
            eventDate.getDate() === today.getDate() &&
            eventDate.getFullYear() !== today.getFullYear()
          );
        }).length > maxEvents && (
          <Text fontSize="xs" color="gray.500" textAlign="center">
            {t('profile:onThisDay.moreEvents', {
              count:
                events.filter((e) => {
                  const today = new Date();
                  const eventDate = new Date(e.date);
                  return (
                    eventDate.getMonth() === today.getMonth() &&
                    eventDate.getDate() === today.getDate() &&
                    eventDate.getFullYear() !== today.getFullYear()
                  );
                }).length - maxEvents,
            })}
          </Text>
        )}
      </VStack>
    </Box>
  );
}

export default OnThisDayWidget;
