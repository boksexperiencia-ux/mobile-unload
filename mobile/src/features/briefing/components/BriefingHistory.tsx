import React, { useState, useMemo, useCallback } from 'react';
import {
  VStack,
  HStack,
  Text,
  Box,
  Input,
  Select,
  Button,
  Icon,
  Badge,
  Pressable,
  CheckIcon,
  Heading,
  Center,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { RefreshControl, FlatList } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectBriefingHistory,
  loadBriefingHistory,
  setCurrentBriefing,
  clearHistory,
} from '@/features/briefing/store/dailyBriefingSlice';
import {
  BriefingContent,
  BriefingHistoryFilter,
  BriefingVariant,
} from '../types';
import { router } from '@/utils/navigation';

interface BriefingHistoryItemProps {
  briefing: BriefingContent;
  onPress: () => void;
}

const BriefingHistoryItem: React.FC<BriefingHistoryItemProps> = ({ briefing, onPress }) => {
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

  const getVariantIcon = (variant: BriefingVariant) => {
    return variant === 'morning' ? 'weather-sunny' : 'weather-night';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  return (
    <Pressable onPress={onPress} _pressed={{ opacity: 0.8 }}>
      <Box
        bg="white"
        rounded="lg"
        shadow={1}
        p={4}
        mb={3}
        _dark={{ bg: 'gray.800' }}
      >
        <HStack justifyContent="space-between" alignItems="flex-start">
          <VStack flex={1}>
            <HStack alignItems="center" mb={1}>
              <Icon
                as={MaterialCommunityIcons}
                name={getVariantIcon(briefing.variant)}
                size={5}
                color={briefing.variant === 'morning' ? 'warning.500' : 'info.500'}
                mr={2}
              />
              <Text fontSize="md" fontWeight="600">
                {formatDate(briefing.generatedAt)}
              </Text>
              {!briefing.readStatus && (
                <Badge
                  colorScheme="info"
                  ml={2}
                  size="sm"
                  variant="solid"
                  rounded="full"
                >
                  New
                </Badge>
              )}
            </HStack>
            <Text fontSize="sm" color="muted.500">
              {new Date(briefing.generatedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <HStack alignItems="center" mt={2} space={2}>
              <Icon
                as={MaterialCommunityIcons}
                name="file-document-outline"
                size={4}
                color="muted.400"
              />
              <Text fontSize="xs" color="muted.500">
                {briefing.sections.length} sections
              </Text>
              <Icon
                as={MaterialCommunityIcons}
                name="clock-outline"
                size={4}
                color="muted.400"
                ml={2}
              />
              <Text fontSize="xs" color="muted.500">
                {briefing.estimatedReadTime} min read
              </Text>
            </HStack>
          </VStack>
          <VStack alignItems="flex-end" space={2}>
            <Badge
              colorScheme={getPriorityColor(briefing.priority)}
              variant="subtle"
              rounded="full"
            >
              {briefing.priority}
            </Badge>
            <Icon
              as={MaterialCommunityIcons}
              name="chevron-right"
              size={5}
              color="muted.400"
            />
          </VStack>
        </HStack>
      </Box>
    </Pressable>
  );
};

export const BriefingHistory: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const history = useAppSelector(selectBriefingHistory);

  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<BriefingHistoryFilter>({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // TODO: Get actual user ID from auth state
      await dispatch(loadBriefingHistory('current-user-id')).unwrap();
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [dispatch]);

  const handleViewBriefing = (briefing: BriefingContent) => {
    dispatch(setCurrentBriefing(briefing));
    router.push('/daily-brief');
  };

  const handleClearHistory = () => {
    dispatch(clearHistory());
  };

  // Filter and search logic
  const filteredHistory = useMemo(() => {
    let filtered = [...history];

    // Apply variant filter
    if (filter.variant) {
      filtered = filtered.filter((b) => b.variant === filter.variant);
    }

    // Apply priority filter
    if (filter.priority) {
      filtered = filtered.filter((b) => b.priority === filter.priority);
    }

    // Apply read status filter
    if (filter.readStatus !== undefined) {
      filtered = filtered.filter((b) => b.readStatus === filter.readStatus);
    }

    // Apply date range filter
    if (filter.startDate) {
      const startDate = new Date(filter.startDate);
      filtered = filtered.filter((b) => new Date(b.generatedAt) >= startDate);
    }
    if (filter.endDate) {
      const endDate = new Date(filter.endDate);
      filtered = filtered.filter((b) => new Date(b.generatedAt) <= endDate);
    }

    // Apply search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((b) => {
        // Search in sections
        return b.sections.some((section) => {
          const inTitle = section.title.toLowerCase().includes(term);
          const inContent = section.content.toLowerCase().includes(term);
          const inItems = section.items?.some((item) =>
            item.text.toLowerCase().includes(term)
          );
          return inTitle || inContent || inItems;
        });
      });
    }

    return filtered;
  }, [history, filter, searchTerm]);

  const unreadCount = history.filter((b) => !b.readStatus).length;

  return (
    <VStack flex={1} bg="muted.50" _dark={{ bg: 'gray.900' }}>
      {/* Header */}
      <Box bg="white" px={4} py={3} shadow={1} _dark={{ bg: 'gray.800' }}>
        <HStack justifyContent="space-between" alignItems="center" mb={2}>
          <Heading size="md">{t('briefing.history.title')}</Heading>
          {unreadCount > 0 && (
            <Badge colorScheme="info" variant="solid" rounded="full">
              {unreadCount} new
            </Badge>
          )}
        </HStack>

        {/* Search */}
        <Input
          placeholder={t('briefing.history.search')}
          value={searchTerm}
          onChangeText={setSearchTerm}
          InputLeftElement={
            <Icon
              as={MaterialCommunityIcons}
              name="magnify"
              size={5}
              ml={3}
              color="muted.400"
            />
          }
          InputRightElement={
            searchTerm ? (
              <Pressable onPress={() => setSearchTerm('')} mr={3}>
                <Icon
                  as={MaterialCommunityIcons}
                  name="close-circle"
                  size={5}
                  color="muted.400"
                />
              </Pressable>
            ) : undefined
          }
        />

        {/* Filters */}
        <HStack space={2} mt={3}>
          <Select
            flex={1}
            placeholder={t('briefing.history.variant')}
            selectedValue={filter.variant || ''}
            onValueChange={(value) =>
              setFilter({ ...filter, variant: value as BriefingVariant || undefined })
            }
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <CheckIcon size="4" />,
            }}
          >
            <Select.Item label={t('briefing.history.all')} value="" />
            <Select.Item label={t('briefing.history.morning')} value="morning" />
            <Select.Item label={t('briefing.history.evening')} value="evening" />
          </Select>

          <Select
            flex={1}
            placeholder={t('briefing.history.priority')}
            selectedValue={filter.priority || ''}
            onValueChange={(value) =>
              setFilter({ ...filter, priority: value as BriefingContent['priority'] || undefined })
            }
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <CheckIcon size="4" />,
            }}
          >
            <Select.Item label={t('briefing.history.all')} value="" />
            <Select.Item label={t('briefing.history.critical')} value="critical" />
            <Select.Item label={t('briefing.history.high')} value="high" />
            <Select.Item label={t('briefing.history.medium')} value="medium" />
            <Select.Item label={t('briefing.history.low')} value="low" />
          </Select>

          <Select
            flex={1}
            placeholder={t('briefing.history.status')}
            selectedValue={
              filter.readStatus === undefined
                ? ''
                : filter.readStatus
                ? 'read'
                : 'unread'
            }
            onValueChange={(value) =>
              setFilter({
                ...filter,
                readStatus:
                  value === '' ? undefined : value === 'read',
              })
            }
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <CheckIcon size="4" />,
            }}
          >
            <Select.Item label={t('briefing.history.all')} value="" />
            <Select.Item label={t('briefing.history.unread')} value="unread" />
            <Select.Item label={t('briefing.history.read')} value="read" />
          </Select>
        </HStack>

        {/* Clear Filters */}
        {(searchTerm || Object.keys(filter).length > 0) && (
          <Button
            variant="ghost"
            size="sm"
            mt={2}
            onPress={() => {
              setSearchTerm('');
              setFilter({});
            }}
            startIcon={
              <Icon as={MaterialCommunityIcons} name="filter-remove" size={4} />
            }
          >
            {t('briefing.history.clearFilters')}
          </Button>
        )}
      </Box>

      {/* History List */}
      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BriefingHistoryItem
            briefing={item}
            onPress={() => handleViewBriefing(item)}
          />
        )}
        contentContainerStyle={{
          padding: 16,
          flexGrow: 1,
        }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <Center flex={1} py={8}>
            <Icon
              as={MaterialCommunityIcons}
              name={searchTerm || Object.keys(filter).length > 0 ? 'magnify-close' : 'history'}
              size={16}
              color="muted.400"
              mb={4}
            />
            <Heading size="sm" mb={2}>
              {searchTerm || Object.keys(filter).length > 0
                ? t('briefing.history.noResults')
                : t('briefing.history.empty')}
            </Heading>
            <Text textAlign="center" color="muted.500">
              {searchTerm || Object.keys(filter).length > 0
                ? t('briefing.history.tryDifferentSearch')
                : t('briefing.history.startGenerating')}
            </Text>
          </Center>
        }
        ListFooterComponent={
          filteredHistory.length > 0 ? (
            <Button
              variant="outline"
              colorScheme="danger"
              mt={4}
              onPress={handleClearHistory}
              startIcon={
                <Icon as={MaterialCommunityIcons} name="delete-outline" size={5} />
              }
            >
              {t('briefing.history.clearAll')}
            </Button>
          ) : null
        }
      />
    </VStack>
  );
};

export default BriefingHistory;