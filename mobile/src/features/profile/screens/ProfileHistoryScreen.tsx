import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Icon,
  Badge,
  Divider,
  Select,
  CheckIcon,
  Image,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';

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
    avatarUrl?: string;
    [key: string]: any;
  };
}

type TimeFilter = 'all' | 'week' | 'month' | 'year';

/**
 * ProfileHistoryScreen
 *
 * Timeline view of user's profile history showing:
 * - Level-up events
 * - Achievement unlocks
 * - Avatar changes
 * - Profile milestones
 * - Join date and anniversaries
 *
 * Features:
 * - Chronological timeline with icons
 * - Filtering by time period
 * - "On This Day" memories
 * - Interactive event cards
 * - Full i18n support
 */
export default function ProfileHistoryScreen() {
  const { t } = useI18n();
  const user = useAppSelector(selectUser);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');

  /**
   * Generate mock timeline events
   * TODO: Replace with actual data from API
   */
  const generateTimelineEvents = (): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    // Joined event
    events.push({
      id: 'joined',
      type: 'joined',
      title: t('profile:history.joined', 'Joined NestQuest'),
      description: t('profile:history.joinedDescription', 'Welcome to the family!'),
      date: new Date(user?.createdAt || Date.now()),
      icon: 'person-add',
      iconColor: 'blue.500',
    });

    // Mock level-up events
    if (user?.level && user.level > 1) {
      for (let i = 2; i <= user.level; i++) {
        const daysAgo = Math.floor(Math.random() * 180);
        events.push({
          id: `level_${i}`,
          type: 'level_up',
          title: t('profile:history.levelUp', { level: i }),
          description: t('profile:history.levelUpDescription', {
            level: i,
          }),
          date: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
          icon: 'stars',
          iconColor: 'purple.500',
          metadata: { level: i },
        });
      }
    }

    // Mock achievement events
    const achievements = [
      {
        id: 'first_mission',
        title: t('profile:history.firstMission', 'First Mission Complete'),
        daysAgo: 150,
      },
      {
        id: 'helper',
        title: t('profile:history.helperAchievement', 'Earned Helper Badge'),
        daysAgo: 120,
      },
      {
        id: 'streak_7',
        title: t('profile:history.weekStreak', '7-Day Streak'),
        daysAgo: 90,
      },
    ];

    achievements.forEach((achievement) => {
      events.push({
        id: achievement.id,
        type: 'achievement',
        title: achievement.title,
        description: t('profile:history.achievementUnlocked', 'Achievement unlocked'),
        date: new Date(Date.now() - achievement.daysAgo * 24 * 60 * 60 * 1000),
        icon: 'emoji-events',
        iconColor: 'amber.500',
        metadata: { achievementId: achievement.id },
      });
    });

    // Mock avatar changes
    const avatarChanges = [
      { daysAgo: 100 },
      { daysAgo: 60 },
      { daysAgo: 30 },
    ];

    avatarChanges.forEach((change, index) => {
      events.push({
        id: `avatar_${index}`,
        type: 'avatar_change',
        title: t('profile:history.avatarChanged', 'Avatar Updated'),
        description: t('profile:history.avatarChangedDescription', 'New profile picture'),
        date: new Date(Date.now() - change.daysAgo * 24 * 60 * 60 * 1000),
        icon: 'photo-camera',
        iconColor: 'green.500',
        metadata: { avatarUrl: user?.avatar },
      });
    });

    // Sort by date (newest first)
    return events.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  const allEvents = useMemo(() => generateTimelineEvents(), [user]);

  /**
   * Filter events by time period
   */
  const filteredEvents = useMemo(() => {
    const now = Date.now();
    const filters: Record<TimeFilter, number> = {
      all: Infinity,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
      year: 365 * 24 * 60 * 60 * 1000,
    };

    const maxAge = filters[timeFilter];
    return allEvents.filter((event) => now - event.date.getTime() <= maxAge);
  }, [allEvents, timeFilter]);

  /**
   * Get "On This Day" events (same day in previous years)
   */
  const onThisDayEvents = useMemo(() => {
    const today = new Date();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();

    return allEvents.filter((event) => {
      const eventDate = new Date(event.date);
      return (
        eventDate.getMonth() === todayMonth &&
        eventDate.getDate() === todayDate &&
        eventDate.getFullYear() !== today.getFullYear()
      );
    });
  }, [allEvents]);

  /**
   * Format date for display
   */
  const formatDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return t('profile:history.today', 'Today');
    } else if (diffDays === 1) {
      return t('profile:history.yesterday', 'Yesterday');
    } else if (diffDays < 7) {
      return t('profile:history.daysAgo', { count: diffDays });
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return t('profile:history.weeksAgo', { count: weeks });
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return t('profile:history.monthsAgo', { count: months });
    } else {
      const years = Math.floor(diffDays / 365);
      return t('profile:history.yearsAgo', { count: years });
    }
  };

  /**
   * Render timeline event
   */
  const renderEvent = (event: TimelineEvent, index: number) => {
    const isLast = index === filteredEvents.length - 1;

    return (
      <HStack key={event.id} space={4} alignItems="flex-start">
        {/* Timeline line */}
        <VStack alignItems="center" w="40px">
          <Box
            w="40px"
            h="40px"
            borderRadius="full"
            bg={event.iconColor}
            alignItems="center"
            justifyContent="center"
            shadow={2}
          >
            <Icon as={MaterialIcons} name={event.icon} size="md" color="white" />
          </Box>
          {!isLast && <Box w="2px" flex={1} bg="gray.300" minH="60px" />}
        </VStack>

        {/* Event content */}
        <VStack flex={1} mb={6}>
          <Text fontSize="sm" color="gray.500" mb={1}>
            {formatDate(event.date)}
          </Text>
          <Box bg="white" p={4} borderRadius={8} shadow={1}>
            <VStack space={2}>
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontSize="md" fontWeight="600">
                  {event.title}
                </Text>
                <Badge colorScheme={event.iconColor.split('.')[0]}>
                  {t(`profile:history.type.${event.type}`)}
                </Badge>
              </HStack>
              <Text fontSize="sm" color="gray.600">
                {event.description}
              </Text>

              {/* Show avatar preview for avatar changes */}
              {event.type === 'avatar_change' && event.metadata?.avatarUrl && (
                <Box mt={2}>
                  <Image
                    source={{ uri: event.metadata.avatarUrl }}
                    alt="Avatar"
                    size="md"
                    borderRadius="full"
                  />
                </Box>
              )}

              {/* Show level badge for level ups */}
              {event.type === 'level_up' && event.metadata?.level && (
                <Box mt={2}>
                  <Badge
                    colorScheme="purple"
                    fontSize="lg"
                    px={3}
                    py={1}
                    borderRadius={8}
                  >
                    {t('profile:history.level', { level: event.metadata.level })}
                  </Badge>
                </Box>
              )}
            </VStack>
          </Box>
        </VStack>
      </HStack>
    );
  };

  /**
   * Render "On This Day" section
   */
  const renderOnThisDay = () => {
    if (onThisDayEvents.length === 0) return null;

    return (
      <Box bg="blue.50" p={4} borderRadius={8} mb={6}>
        <HStack space={2} alignItems="center" mb={3}>
          <Icon as={MaterialIcons} name="history" color="blue.600" size="lg" />
          <Text fontSize="lg" fontWeight="bold" color="blue.800">
            {t('profile:history.onThisDay', 'On This Day')}
          </Text>
        </HStack>
        <VStack space={2}>
          {onThisDayEvents.map((event) => {
            const yearsAgo = new Date().getFullYear() - new Date(event.date).getFullYear();
            return (
              <Box key={event.id} bg="white" p={3} borderRadius={6}>
                <Text fontSize="sm" fontWeight="600">
                  {event.title}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {t('profile:history.yearsAgo', { count: yearsAgo })}
                </Text>
              </Box>
            );
          })}
        </VStack>
      </Box>
    );
  };

  return (
    <Box flex={1} bg="gray.50" safeArea>
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <VStack space={2}>
            <Text fontSize="2xl" fontWeight="bold">
              {t('profile:history.title', 'Your Journey')}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {t('profile:history.description', 'Your NestQuest story over time')}
            </Text>
          </VStack>

          {/* Time filter */}
          <HStack space={3} alignItems="center">
            <Text fontWeight="600" color="gray.700">
              {t('profile:history.showEvents', 'Show events:')}
            </Text>
            <Select
              flex={1}
              selectedValue={timeFilter}
              onValueChange={(value) => setTimeFilter(value as TimeFilter)}
              _selectedItem={{
                bg: 'primary.100',
                endIcon: <CheckIcon size="5" />,
              }}
            >
              <Select.Item
                label={t('profile:history.filter.all', 'All Time')}
                value="all"
              />
              <Select.Item
                label={t('profile:history.filter.week', 'This Week')}
                value="week"
              />
              <Select.Item
                label={t('profile:history.filter.month', 'This Month')}
                value="month"
              />
              <Select.Item
                label={t('profile:history.filter.year', 'This Year')}
                value="year"
              />
            </Select>
          </HStack>

          <Divider />

          {/* On This Day */}
          {renderOnThisDay()}

          {/* Timeline */}
          <VStack space={0}>
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event, index) => renderEvent(event, index))
            ) : (
              <Box bg="white" p={8} borderRadius={8} alignItems="center">
                <Icon
                  as={MaterialIcons}
                  name="event-busy"
                  size="3xl"
                  color="gray.400"
                  mb={2}
                />
                <Text color="gray.600" textAlign="center">
                  {t('profile:history.noEvents', 'No events in this time period')}
                </Text>
              </Box>
            )}
          </VStack>
        </VStack>
      </ScrollView>
    </Box>
  );
}
