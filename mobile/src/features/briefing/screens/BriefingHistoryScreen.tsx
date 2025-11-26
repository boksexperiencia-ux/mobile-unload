/**
 * Briefing History Screen
 *
 * View past daily briefings with filtering and search
 */

import React, { useState, useEffect, useMemo } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Input,
  Icon,
  Badge,
  Select,
  Button,
  Divider,
  Center,
  Spinner,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { router } from '@/utils/navigation';

import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectBriefingHistory,
  loadBriefingHistory,
  setCurrentBriefing,
} from '../store/dailyBriefingSlice';
import { BriefingContent, BriefingVariant } from '../types';

export default function BriefingHistoryScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  const history = useAppSelector(selectBriefingHistory);

  const [searchQuery, setSearchQuery] = useState('');
  const [variantFilter, setVariantFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      await dispatch(loadBriefingHistory('current-user-id')).unwrap();
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and search briefings
  const filteredBriefings = useMemo(() => {
    return history.filter(briefing => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        briefing.sections.some(section =>
          section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          section.content.toLowerCase().includes(searchQuery.toLowerCase())
        );

      // Variant filter
      const matchesVariant =
        variantFilter === 'all' ||
        briefing.variant === variantFilter;

      // Priority filter
      const matchesPriority =
        priorityFilter === 'all' ||
        briefing.priority === priorityFilter;

      // Status filter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'read' && briefing.readStatus) ||
        (statusFilter === 'unread' && !briefing.readStatus);

      return matchesSearch && matchesVariant && matchesPriority && matchesStatus;
    });
  }, [history, searchQuery, variantFilter, priorityFilter, statusFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setVariantFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
  };

  const handleSelectBriefing = (briefing: BriefingContent) => {
    dispatch(setCurrentBriefing(briefing));
    router.back();
  };

  const getPriorityColor = (priority: string) => {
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

  const getVariantIcon = (variant?: BriefingVariant) => {
    return variant === 'morning' ? 'weather-sunny' : 'weather-night';
  };

  const renderBriefingItem = ({ item }: { item: BriefingContent }) => (
    <TouchableOpacity onPress={() => handleSelectBriefing(item)}>
      <Box
        bg={item.readStatus ? 'white' : 'blue.50'}
        borderWidth={1}
        borderColor="gray.200"
        borderRadius="md"
        p={3}
        mb={2}
      >
        <HStack justifyContent="space-between" alignItems="flex-start" mb={2}>
          <HStack flex={1} space={2} alignItems="center">
            <Icon
              as={MaterialCommunityIcons}
              name={getVariantIcon(item.variant)}
              size="md"
              color={item.variant === 'morning' ? 'warning.500' : 'info.500'}
            />
            <VStack flex={1}>
              <Text fontWeight="600">
                {new Date(item.generatedAt).toLocaleDateString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
              <Text fontSize="xs" color="gray.600">
                {new Date(item.generatedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </VStack>
          </HStack>

          <HStack space={1}>
            <Badge colorScheme={getPriorityColor(item.priority)} variant="subtle">
              {item.priority}
            </Badge>
            {!item.readStatus && (
              <Badge colorScheme="blue">Unread</Badge>
            )}
          </HStack>
        </HStack>

        {/* Section Count */}
        <HStack space={2} alignItems="center" mb={2}>
          <Icon as={MaterialCommunityIcons} name="view-list" size="xs" color="gray.500" />
          <Text fontSize="xs" color="gray.600">
            {item.sections.length} {t('briefing:sections.title')}
          </Text>
          {item.estimatedReadTime && (
            <>
              <Text fontSize="xs" color="gray.400">•</Text>
              <Icon as={MaterialCommunityIcons} name="clock-outline" size="xs" color="gray.500" />
              <Text fontSize="xs" color="gray.600">
                {item.estimatedReadTime} {t('briefing:readTime')}
              </Text>
            </>
          )}
        </HStack>

        {/* Preview of sections */}
        <VStack space={1}>
          {item.sections.slice(0, 3).map((section, index) => (
            <HStack key={index} space={2} alignItems="center">
              <Box w={1} h={1} borderRadius="full" bg="gray.400" />
              <Text fontSize="xs" color="gray.600" numberOfLines={1} flex={1}>
                {section.title}
              </Text>
            </HStack>
          ))}
          {item.sections.length > 3 && (
            <Text fontSize="xs" color="gray.500" fontStyle="italic">
              +{item.sections.length - 3} more sections
            </Text>
          )}
        </VStack>
      </Box>
    </TouchableOpacity>
  );

  if (isLoading && history.length === 0) {
    return (
      <Center flex={1}>
        <Spinner size="lg" />
        <Text mt={4}>{t('common:loading')}</Text>
      </Center>
    );
  }

  return (
    <Box flex={1} bg="white">
      <VStack flex={1}>
        {/* Header */}
        <Box p={4} pb={2}>
          <Heading size="lg">{t('briefing:history.title')}</Heading>

          {/* Search */}
          <Input
            mt={3}
            placeholder={t('briefing:history.search')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftElement={
              <Icon
                as={MaterialCommunityIcons}
                name="magnify"
                size="sm"
                ml={2}
                color="gray.400"
              />
            }
          />

          {/* Filters */}
          <HStack space={2} mt={2}>
            <Select
              flex={1}
              selectedValue={variantFilter}
              onValueChange={setVariantFilter}
              placeholder={t('briefing:history.variant')}
              fontSize="sm"
            >
              <Select.Item label={t('briefing:history.all')} value="all" />
              <Select.Item label={t('briefing:history.morning')} value="morning" />
              <Select.Item label={t('briefing:history.evening')} value="evening" />
            </Select>

            <Select
              flex={1}
              selectedValue={priorityFilter}
              onValueChange={setPriorityFilter}
              placeholder={t('briefing:history.priority')}
              fontSize="sm"
            >
              <Select.Item label={t('briefing:history.all')} value="all" />
              <Select.Item label={t('briefing:history.critical')} value="critical" />
              <Select.Item label={t('briefing:history.high')} value="high" />
              <Select.Item label={t('briefing:history.medium')} value="medium" />
              <Select.Item label={t('briefing:history.low')} value="low" />
            </Select>

            <Select
              flex={1}
              selectedValue={statusFilter}
              onValueChange={setStatusFilter}
              placeholder={t('briefing:history.status')}
              fontSize="sm"
            >
              <Select.Item label={t('briefing:history.all')} value="all" />
              <Select.Item label={t('briefing:history.read')} value="read" />
              <Select.Item label={t('briefing:history.unread')} value="unread" />
            </Select>
          </HStack>

          {/* Clear Filters Button */}
          {(searchQuery || variantFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all') && (
            <Button
              mt={2}
              size="sm"
              variant="ghost"
              onPress={clearFilters}
              leftIcon={<Icon as={MaterialCommunityIcons} name="filter-remove" />}
            >
              {t('briefing:history.clearFilters')}
            </Button>
          )}

          <Divider mt={2} />
        </Box>

        {/* Briefing List */}
        <Box flex={1} px={4}>
          {filteredBriefings.length > 0 ? (
            <FlatList
              data={filteredBriefings}
              renderItem={renderBriefingItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <Center flex={1}>
              <Icon
                as={MaterialCommunityIcons}
                name="file-document-outline"
                size="3xl"
                color="gray.300"
                mb={2}
              />
              <Text fontWeight="600" fontSize="md" mb={1}>
                {searchQuery || variantFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all'
                  ? t('briefing:history.noResults')
                  : t('briefing:history.empty')}
              </Text>
              <Text fontSize="sm" color="gray.500" textAlign="center">
                {searchQuery || variantFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all'
                  ? t('briefing:history.tryDifferentSearch')
                  : t('briefing:history.startGenerating')}
              </Text>
            </Center>
          )}
        </Box>
      </VStack>
    </Box>
  );
}
