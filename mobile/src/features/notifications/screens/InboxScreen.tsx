/**
 * InboxScreen.tsx
 *
 * Migrated from: src/pages/Inbox.tsx
 * Feature: notifications
 *
 * Inbox screen for displaying family notifications, achievements, rewards, and messages.
 * Users can filter messages by type, mark as read, and take action on notifications.
 */

import React, { useState } from 'react';
import { FlatList } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Badge,
  Pressable,
  ScrollView,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { router } from '@/utils/navigation';

type MessageType = 'achievement' | 'reward' | 'quest' | 'family' | 'system' | 'celebration';
type Priority = 'high' | 'medium' | 'low';

interface Message {
  id: string;
  type: MessageType;
  title: string;
  description: string;
  time: string;
  read: boolean;
  priority: Priority;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  actionRoute?: string;
  data?: {
    tickets?: number;
    xp?: number;
    badge?: string;
  };
}

export default function InboxScreen() {
  const { t } = useI18n();
  const [selectedTab, setSelectedTab] = useState<MessageType | 'all'>('all');
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);

  // Sample messages - in a real app, this would come from state/API
  const messages: Message[] = [
    {
      id: '1',
      type: 'achievement',
      title: t('notifications:inbox.sampleMessages.achievement.title'),
      description: t('notifications:inbox.sampleMessages.achievement.description'),
      time: '2 minutes ago',
      read: false,
      priority: 'high',
      icon: 'trophy',
      iconColor: 'yellow.500',
      actionRoute: '/achievements',
      data: { badge: 'House Hero', xp: 100 },
    },
    {
      id: '2',
      type: 'reward',
      title: t('notifications:inbox.sampleMessages.bonusTickets.title'),
      description: t('notifications:inbox.sampleMessages.bonusTickets.description'),
      time: '1 hour ago',
      read: false,
      priority: 'medium',
      icon: 'cash',
      iconColor: 'yellow.500',
      data: { tickets: 50 },
    },
    {
      id: '3',
      type: 'quest',
      title: t('notifications:inbox.sampleMessages.newQuest.title'),
      description: t('notifications:inbox.sampleMessages.newQuest.description'),
      time: '3 hours ago',
      read: true,
      priority: 'medium',
      icon: 'flag',
      iconColor: 'purple.500',
      actionRoute: '/tasks',
    },
  ];

  const unreadCount = messages.filter((m) => !m.read).length;
  const filteredMessages =
    selectedTab === 'all' ? messages : messages.filter((m) => m.type === selectedTab);

  const handleToggleMessage = (messageId: string) => {
    setSelectedMessages((prev) =>
      prev.includes(messageId) ? prev.filter((id) => id !== messageId) : [...prev, messageId]
    );
  };

  const handleMarkAsRead = () => {
    // Implementation would update message state
    console.log('Mark as read:', selectedMessages);
    setSelectedMessages([]);
  };

  const getPriorityBorderColor = (priority: Priority) => {
    switch (priority) {
      case 'high':
        return 'red.400';
      case 'medium':
        return 'yellow.400';
      default:
        return 'gray.300';
    }
  };

  const tabs: Array<{ key: MessageType | 'all'; label: string }> = [
    { key: 'all', label: t('notifications:inbox.tabs.all') },
    { key: 'achievement', label: '🏆' },
    { key: 'quest', label: '🎯' },
    { key: 'family', label: '👨‍👩‍👧‍👦' },
    { key: 'reward', label: '🎁' },
    { key: 'system', label: '⚙️' },
  ];

  const renderMessage = ({ item: message }: { item: Message }) => (
    <Pressable key={message.id} onPress={() => handleToggleMessage(message.id)} mb={3}>
      {({ isPressed }) => (
        <Box
          borderLeftWidth={4}
          borderLeftColor={getPriorityBorderColor(message.priority)}
          rounded="lg"
          borderWidth={1}
          borderColor={selectedMessages.includes(message.id) ? 'primary.500' : 'gray.200'}
          bg={isPressed ? 'gray.50' : message.read ? 'gray.50' : 'white'}
          shadow={message.read ? 0 : 2}
          p={4}
        >
          <HStack space={3} alignItems="flex-start">
            {/* Selection Checkbox */}
            <Pressable onPress={() => handleToggleMessage(message.id)}>
              <Icon
                as={Ionicons}
                name={
                  selectedMessages.includes(message.id) ? 'checkmark-circle' : 'ellipse-outline'
                }
                size="md"
                color={selectedMessages.includes(message.id) ? 'primary.500' : 'gray.400'}
              />
            </Pressable>

            {/* Message Icon */}
            <Box
              w={12}
              h={12}
              rounded="xl"
              bg="gray.100"
              justifyContent="center"
              alignItems="center"
            >
              <Icon as={Ionicons} name={message.icon} size="lg" color={message.iconColor} />
            </Box>

            {/* Message Content */}
            <VStack space={2} flex={1}>
              <HStack justifyContent="space-between" alignItems="flex-start">
                <Heading
                  size="sm"
                  flex={1}
                  fontWeight={message.read ? 'medium' : 'bold'}
                  color={message.read ? 'gray.600' : 'gray.900'}
                  numberOfLines={1}
                >
                  {message.title}
                </Heading>
                <HStack space={1} alignItems="center">
                  {!message.read && <Box w={2} h={2} rounded="full" bg="primary.500" />}
                  <Text fontSize="xs" color="gray.500">
                    {message.time}
                  </Text>
                </HStack>
              </HStack>

              <Text fontSize="sm" color={message.read ? 'gray.500' : 'gray.700'} numberOfLines={2}>
                {message.description}
              </Text>

              {/* Message Data Badges */}
              {message.data && (
                <HStack space={2} flexWrap="wrap">
                  {message.data.tickets && (
                    <Badge colorScheme="warning" variant="subtle" rounded="md">
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="cash" size="xs" />
                        <Text fontSize="xs">+{message.data.tickets} tickets</Text>
                      </HStack>
                    </Badge>
                  )}
                  {message.data.xp && (
                    <Badge colorScheme="primary" variant="subtle" rounded="md">
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="star" size="xs" />
                        <Text fontSize="xs">+{message.data.xp} XP</Text>
                      </HStack>
                    </Badge>
                  )}
                  {message.data.badge && (
                    <Badge colorScheme="success" variant="subtle" rounded="md">
                      <HStack space={1} alignItems="center">
                        <Icon as={Ionicons} name="ribbon" size="xs" />
                        <Text fontSize="xs">{message.data.badge}</Text>
                      </HStack>
                    </Badge>
                  )}
                </HStack>
              )}

              {/* Action Button */}
              {message.actionRoute && (
                <Button
                  variant="outline"
                  size="sm"
                  alignSelf="flex-start"
                  onPress={() => router.push(message.actionRoute!)}
                >
                  {t('notifications:inbox.actions.viewAll')}
                </Button>
              )}
            </VStack>
          </HStack>
        </Box>
      )}
    </Pressable>
  );

  return (
    <ScrollView>
      <VStack space={4} p={4}>
        {/* Header */}
        <Box bg="white" rounded="lg" shadow={2} p={4}>
          <Heading size="lg" mb={1}>
            {t('notifications:inbox.title')}
          </Heading>
          <Text color="gray.600">{t('notifications:inbox.subtitle')}</Text>
        </Box>

        {/* Stats Cards */}
        <HStack space={3} justifyContent="space-between">
          {[
            {
              icon: 'notifications',
              label: t('notifications:inbox.stats.unread'),
              value: unreadCount,
              color: 'primary.500',
            },
            {
              icon: 'trophy',
              label: t('notifications:inbox.stats.achievements'),
              value: 3,
              color: 'yellow.500',
            },
            {
              icon: 'cash',
              label: t('notifications:inbox.stats.bonusTickets'),
              value: 150,
              color: 'green.500',
            },
            {
              icon: 'flame',
              label: t('notifications:inbox.stats.dayStreak'),
              value: 7,
              color: 'orange.500',
            },
          ].map((stat, index) => (
            <Box key={index} bg="white" rounded="lg" shadow={2} p={3} flex={1}>
              <VStack space={2} alignItems="center">
                <Icon as={Ionicons} name={stat.icon as any} size="md" color={stat.color} />
                <Text fontSize="2xl" fontWeight="bold">
                  {stat.value}
                </Text>
                <Text fontSize="xs" color="gray.600" textAlign="center" numberOfLines={1}>
                  {stat.label}
                </Text>
              </VStack>
            </Box>
          ))}
        </HStack>

        {/* Messages Section */}
        <Box bg="white" rounded="lg" shadow={2} p={4}>
          <HStack justifyContent="space-between" alignItems="center" mb={4}>
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="mail" size="md" color="primary.500" />
              <Heading size="md">{t('notifications:inbox.messages.title')}</Heading>
            </HStack>
            {selectedMessages.length > 0 && (
              <HStack space={2}>
                <Button variant="outline" size="sm" onPress={handleMarkAsRead}>
                  <Icon as={Ionicons} name="checkmark-circle" size="sm" />
                </Button>
                <Button variant="outline" size="sm">
                  <Icon as={Ionicons} name="trash" size="sm" />
                </Button>
              </HStack>
            )}
          </HStack>

          {/* Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} mb={4}>
            <HStack space={2}>
              {tabs.map((tab) => (
                <Pressable key={tab.key} onPress={() => setSelectedTab(tab.key)}>
                  {({ isPressed }) => (
                    <Box
                      px={4}
                      py={2}
                      rounded="full"
                      bg={
                        selectedTab === tab.key
                          ? 'primary.500'
                          : isPressed
                          ? 'gray.200'
                          : 'gray.100'
                      }
                    >
                      <Text
                        fontWeight="medium"
                        color={selectedTab === tab.key ? 'white' : 'gray.700'}
                      >
                        {tab.label}
                      </Text>
                    </Box>
                  )}
                </Pressable>
              ))}
            </HStack>
          </ScrollView>

          {/* Messages List */}
          {filteredMessages.length === 0 ? (
            <Box py={8} alignItems="center">
              <Icon as={Ionicons} name="notifications-off" size="xl" color="gray.400" mb={2} />
              <Heading size="sm" color="gray.600">
                {t('notifications:inbox.messages.empty')}
              </Heading>
              <Text color="gray.500">{t('notifications:inbox.messages.emptyDescription')}</Text>
            </Box>
          ) : (
            <FlatList
              data={filteredMessages}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </Box>

        {/* Quick Actions */}
        <HStack space={3}>
          {[
            { key: 'achievements', icon: 'trophy', color: 'yellow.500' },
            { key: 'quests', icon: 'flag', color: 'purple.500' },
            { key: 'rewards', icon: 'gift', color: 'pink.500' },
          ].map((action) => (
            <Box key={action.key} bg="white" rounded="lg" shadow={2} p={4} flex={1}>
              <VStack space={3} alignItems="center">
                <Icon as={Ionicons} name={action.icon as any} size="xl" color={action.color} />
                <Heading size="xs" textAlign="center">
                  {t(`notifications:inbox.quickActions.${action.key}.title`)}
                </Heading>
                <Text fontSize="xs" color="gray.600" textAlign="center" numberOfLines={2}>
                  {t(`notifications:inbox.quickActions.${action.key}.description`)}
                </Text>
                <Button variant="outline" size="sm">
                  {t('notifications:inbox.actions.viewAll')}
                </Button>
              </VStack>
            </Box>
          ))}
        </HStack>
      </VStack>
    </ScrollView>
  );
}
