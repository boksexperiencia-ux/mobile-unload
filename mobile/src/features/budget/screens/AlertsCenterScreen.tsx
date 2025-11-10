/**
 * AlertsCenterScreen.tsx
 *
 * Production-ready budget alerts center showing over-budget warnings,
 * approaching limit notifications, goal achievements, and recommendations.
 *
 * Features:
 * - Alert feed with filtering (All, Unread, Important)
 * - Color-coded alert types (warning, info, success, error)
 * - Mark as read/unread functionality
 * - Delete alerts with confirmation
 * - Pull-to-refresh support
 * - Empty state handling
 * - Full i18n support
 * - Full accessibility support
 *
 * @since 2024-01-09
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  ScrollView,
  RefreshControl,
  Platform,
  Pressable,
  Alert as RNAlert,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Icon,
  Pressable as NBPressable,
  useTheme,
  useColorModeValue,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useI18n } from '@/i18n/hooks';

// ============================================================================
// Types & Interfaces
// ============================================================================

type AlertType = 'overBudget' | 'approachingLimit' | 'goalAchieved' | 'unusualSpending' | 'recommendation' | 'warning' | 'info';
type AlertSeverity = 'error' | 'warning' | 'success' | 'info';

interface BudgetAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  timestamp: Date;
  isRead: boolean;
  isImportant: boolean;
}

type FilterType = 'all' | 'unread' | 'important';

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get relative time string (e.g., "2 hours ago")
 */
const getRelativeTime = (date: Date, t: (key: string, fallback?: string) => string): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffMs / 604800000);

  if (diffMinutes < 1) {
    return t('budget:alertsCenter.relativeTime.justNow', 'Just now');
  } else if (diffMinutes < 60) {
    return t('budget:alertsCenter.relativeTime.minutesAgo', { count: diffMinutes }, '{{count}} minutes ago');
  } else if (diffHours < 24) {
    return t('budget:alertsCenter.relativeTime.hoursAgo', { count: diffHours }, '{{count}} hours ago');
  } else if (diffDays < 7) {
    return t('budget:alertsCenter.relativeTime.daysAgo', { count: diffDays }, '{{count}} days ago');
  } else {
    return t('budget:alertsCenter.relativeTime.weeksAgo', { count: diffWeeks }, '{{count}} weeks ago');
  }
};

/**
 * Get color scheme for alert severity
 */
const getAlertColors = (severity: AlertSeverity) => {
  switch (severity) {
    case 'error':
      return {
        bg: 'red.50',
        borderColor: 'red.500',
        iconColor: 'red.600',
        badgeBg: 'red.100',
        badgeText: 'red.800',
      };
    case 'warning':
      return {
        bg: 'yellow.50',
        borderColor: 'yellow.500',
        iconColor: 'yellow.600',
        badgeBg: 'yellow.100',
        badgeText: 'yellow.800',
      };
    case 'success':
      return {
        bg: 'green.50',
        borderColor: 'green.500',
        iconColor: 'green.600',
        badgeBg: 'green.100',
        badgeText: 'green.800',
      };
    case 'info':
    default:
      return {
        bg: 'blue.50',
        borderColor: 'blue.500',
        iconColor: 'blue.600',
        badgeBg: 'blue.100',
        badgeText: 'blue.800',
      };
  }
};

/**
 * Get icon name for alert type
 */
const getAlertIcon = (type: AlertType): keyof typeof Ionicons.glyphMap => {
  switch (type) {
    case 'overBudget':
      return 'alert-circle';
    case 'approachingLimit':
      return 'warning';
    case 'goalAchieved':
      return 'trophy';
    case 'unusualSpending':
      return 'pulse';
    case 'recommendation':
      return 'bulb';
    case 'warning':
      return 'warning';
    case 'info':
    default:
      return 'information-circle';
  }
};

// ============================================================================
// Mock Data (Replace with real data from Redux/API)
// ============================================================================

const generateMockAlerts = (t: (key: string, fallback?: string) => string): BudgetAlert[] => {
  const now = new Date();

  return [
    {
      id: '1',
      type: 'overBudget',
      severity: 'error',
      title: t('budget:alertsCenter.mockAlerts.overBudget.title', 'Groceries Over Budget'),
      description: t('budget:alertsCenter.mockAlerts.overBudget.description', 'You\'ve exceeded your groceries budget by $127.50 this month. Consider reviewing your spending.'),
      timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      isRead: false,
      isImportant: true,
    },
    {
      id: '2',
      type: 'approachingLimit',
      severity: 'warning',
      title: t('budget:alertsCenter.mockAlerts.approachingLimit.title', 'Dining Budget Alert'),
      description: t('budget:alertsCenter.mockAlerts.approachingLimit.description', 'You\'ve used 85% of your dining out budget. $45 remaining for this month.'),
      timestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000), // 5 hours ago
      isRead: false,
      isImportant: false,
    },
    {
      id: '3',
      type: 'goalAchieved',
      severity: 'success',
      title: t('budget:alertsCenter.mockAlerts.goalAchieved.title', 'Savings Goal Reached!'),
      description: t('budget:alertsCenter.mockAlerts.goalAchieved.description', 'Congratulations! You\'ve reached your Emergency Fund goal of $5,000.'),
      timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      isRead: true,
      isImportant: true,
    },
    {
      id: '4',
      type: 'unusualSpending',
      severity: 'warning',
      title: t('budget:alertsCenter.mockAlerts.unusualSpending.title', 'Unusual Spending Detected'),
      description: t('budget:alertsCenter.mockAlerts.unusualSpending.description', 'Your entertainment spending is 45% higher than usual this month.'),
      timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      isRead: true,
      isImportant: false,
    },
    {
      id: '5',
      type: 'recommendation',
      severity: 'info',
      title: t('budget:alertsCenter.mockAlerts.recommendation.title', 'Budget Optimization'),
      description: t('budget:alertsCenter.mockAlerts.recommendation.description', 'Based on your spending patterns, you could save $200/month by reducing subscription costs.'),
      timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      isRead: true,
      isImportant: false,
    },
  ];
};

// ============================================================================
// Alert Card Component
// ============================================================================

interface AlertCardProps {
  alert: BudgetAlert;
  onToggleRead: (id: string) => void;
  onDelete: (id: string) => void;
  t: (key: string, options?: any, fallback?: string) => string;
}

const AlertCard: React.FC<AlertCardProps> = ({ alert, onToggleRead, onDelete, t }) => {
  const colors = getAlertColors(alert.severity);
  const iconName = getAlertIcon(alert.type);
  const relativeTime = getRelativeTime(alert.timestamp, t);

  const handleDelete = useCallback(() => {
    RNAlert.alert(
      t('budget:alertsCenter.actions.deleteConfirm', 'Delete Alert'),
      t('budget:alertsCenter.actions.deleteConfirmMessage', 'Are you sure you want to delete this alert?'),
      [
        {
          text: t('budget:alertsCenter.actions.cancel', 'Cancel'),
          style: 'cancel',
        },
        {
          text: t('budget:alertsCenter.actions.delete', 'Delete'),
          style: 'destructive',
          onPress: () => onDelete(alert.id),
        },
      ]
    );
  }, [alert.id, onDelete, t]);

  return (
    <Box
      bg={alert.isRead ? 'white' : colors.bg}
      borderWidth={1}
      borderColor={colors.borderColor}
      borderLeftWidth={4}
      borderRadius="lg"
      p={4}
      mb={3}
      shadow={2}
      opacity={alert.isRead ? 0.85 : 1}
      accessibilityRole="button"
      accessibilityLabel={t('budget:alertsCenter.accessibility.alertCard', 'Alert card')}
      accessibilityHint={`${alert.title}. ${alert.description}. ${relativeTime}`}
    >
      <VStack space={3}>
        {/* Header */}
        <HStack space={3} alignItems="flex-start">
          {/* Icon */}
          <Box
            bg={colors.badgeBg}
            p={2}
            borderRadius="full"
            accessibilityElementsHidden
          >
            <Icon
              as={Ionicons}
              name={iconName}
              size="md"
              color={colors.iconColor}
            />
          </Box>

          {/* Content */}
          <VStack flex={1} space={1}>
            <HStack justifyContent="space-between" alignItems="flex-start">
              <Heading size="sm" flex={1} numberOfLines={2}>
                {alert.title}
              </Heading>
              {alert.isImportant && (
                <Badge
                  bg="red.500"
                  _text={{ color: 'white', fontSize: 'xs', fontWeight: 'bold' }}
                  borderRadius="full"
                  px={2}
                  py={0.5}
                  ml={2}
                  accessibilityLabel={t('budget:alertsCenter.tabs.important', 'Important')}
                >
                  {t('budget:alertsCenter.tabs.important', 'Important')}
                </Badge>
              )}
            </HStack>

            <Text fontSize="sm" color="gray.600" numberOfLines={3}>
              {alert.description}
            </Text>

            {/* Metadata */}
            <HStack space={2} alignItems="center" mt={1}>
              <Badge
                bg={colors.badgeBg}
                _text={{ color: colors.badgeText, fontSize: 'xs' }}
                borderRadius="md"
                accessibilityLabel={t('budget:alertsCenter.accessibility.alertType', { type: t(`budget:alertsCenter.types.${alert.type}`, alert.type) }, 'Alert type: {{type}}')}
              >
                {t(`budget:alertsCenter.types.${alert.type}`, alert.type)}
              </Badge>
              <Text fontSize="xs" color="gray.500" accessibilityLabel={t('budget:alertsCenter.accessibility.timestamp', { time: relativeTime }, '{{time}}')}>
                {relativeTime}
              </Text>
            </HStack>
          </VStack>
        </HStack>

        {/* Actions */}
        <HStack space={2} justifyContent="flex-end">
          <NBPressable
            onPress={() => onToggleRead(alert.id)}
            p={2}
            borderRadius="md"
            _pressed={{ bg: 'gray.100' }}
            accessibilityRole="button"
            accessibilityLabel={alert.isRead
              ? t('budget:alertsCenter.accessibility.markUnreadButton', 'Mark alert as unread')
              : t('budget:alertsCenter.accessibility.markReadButton', 'Mark alert as read')
            }
          >
            <HStack space={1} alignItems="center">
              <Icon
                as={Ionicons}
                name={alert.isRead ? 'mail-unread' : 'mail-open'}
                size="sm"
                color="blue.600"
              />
              <Text fontSize="xs" color="blue.600" fontWeight="medium">
                {alert.isRead
                  ? t('budget:alertsCenter.actions.markUnread', 'Mark as Unread')
                  : t('budget:alertsCenter.actions.markRead', 'Mark as Read')
                }
              </Text>
            </HStack>
          </NBPressable>

          <NBPressable
            onPress={handleDelete}
            p={2}
            borderRadius="md"
            _pressed={{ bg: 'red.50' }}
            accessibilityRole="button"
            accessibilityLabel={t('budget:alertsCenter.accessibility.deleteButton', 'Delete alert')}
          >
            <HStack space={1} alignItems="center">
              <Icon
                as={Ionicons}
                name="trash-outline"
                size="sm"
                color="red.600"
              />
              <Text fontSize="xs" color="red.600" fontWeight="medium">
                {t('budget:alertsCenter.actions.delete', 'Delete')}
              </Text>
            </HStack>
          </NBPressable>
        </HStack>
      </VStack>
    </Box>
  );
};

// ============================================================================
// Main Screen Component
// ============================================================================

const AlertsCenterScreen: React.FC = () => {
  const { t } = useI18n();
  const theme = useTheme();
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  // State
  const [alerts, setAlerts] = useState<BudgetAlert[]>(() => generateMockAlerts(t));
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Filtered alerts
  const filteredAlerts = useMemo(() => {
    switch (selectedFilter) {
      case 'unread':
        return alerts.filter(alert => !alert.isRead);
      case 'important':
        return alerts.filter(alert => alert.isImportant);
      case 'all':
      default:
        return alerts;
    }
  }, [alerts, selectedFilter]);

  // Stats
  const stats = useMemo(() => ({
    total: alerts.length,
    unread: alerts.filter(a => !a.isRead).length,
    important: alerts.filter(a => a.isImportant).length,
    today: alerts.filter(a => {
      const today = new Date();
      return a.timestamp.toDateString() === today.toDateString();
    }).length,
  }), [alerts]);

  // Handlers
  const handleToggleRead = useCallback((id: string) => {
    setAlerts(prev => prev.map(alert =>
      alert.id === id ? { ...alert, isRead: !alert.isRead } : alert
    ));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setAlerts(generateMockAlerts(t));
    setRefreshing(false);
  }, [t]);

  return (
    <Box flex={1} bg={bgColor}>
      {/* Gradient Header */}
      <LinearGradient
        colors={[theme.colors.purple[600], theme.colors.pink[500]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Box safeAreaTop px={6} pt={4} pb={6}>
          <VStack space={2}>
            <HStack space={2} alignItems="center">
              <Icon as={Ionicons} name="notifications" size="lg" color="white" />
              <Heading size="xl" color="white">
                {t('budget:alertsCenter.title', 'Budget Alerts')}
              </Heading>
            </HStack>
            <Text color="white" opacity={0.9} fontSize="sm">
              {t('budget:alertsCenter.subtitle', 'Stay on top of your budget health')}
            </Text>
          </VStack>

          {/* Stats */}
          <HStack space={2} mt={4}>
            <Box flex={1} bg="white" bg-opacity={0.2} borderRadius="lg" p={3}>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {stats.total}
              </Text>
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('budget:alertsCenter.stats.totalAlerts', 'Total Alerts')}
              </Text>
            </Box>
            <Box flex={1} bg="white" bg-opacity={0.2} borderRadius="lg" p={3}>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {stats.unread}
              </Text>
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('budget:alertsCenter.stats.unreadCount', 'Unread')}
              </Text>
            </Box>
            <Box flex={1} bg="white" bg-opacity={0.2} borderRadius="lg" p={3}>
              <Text fontSize="2xl" fontWeight="bold" color="white">
                {stats.important}
              </Text>
              <Text fontSize="xs" color="white" opacity={0.9}>
                {t('budget:alertsCenter.stats.importantCount', 'Important')}
              </Text>
            </Box>
          </HStack>
        </Box>
      </LinearGradient>

      {/* Filter Tabs */}
      <HStack
        bg="white"
        px={4}
        py={2}
        space={2}
        borderBottomWidth={1}
        borderBottomColor="gray.200"
      >
        {(['all', 'unread', 'important'] as FilterType[]).map((filter) => (
          <NBPressable
            key={filter}
            flex={1}
            onPress={() => setSelectedFilter(filter)}
            bg={selectedFilter === filter ? 'purple.100' : 'transparent'}
            borderRadius="lg"
            p={2}
            _pressed={{ bg: selectedFilter === filter ? 'purple.200' : 'gray.100' }}
            accessibilityRole="tab"
            accessibilityState={{ selected: selectedFilter === filter }}
            accessibilityLabel={t('budget:alertsCenter.accessibility.filterTab', { filter: t(`budget:alertsCenter.tabs.${filter}`, filter) }, 'Filter: {{filter}}')}
          >
            <Text
              textAlign="center"
              fontSize="sm"
              fontWeight={selectedFilter === filter ? 'bold' : 'medium'}
              color={selectedFilter === filter ? 'purple.700' : 'gray.600'}
            >
              {t(`budget:alertsCenter.tabs.${filter}`, filter.charAt(0).toUpperCase() + filter.slice(1))}
            </Text>
          </NBPressable>
        ))}
      </HStack>

      {/* Alerts List */}
      <ScrollView
        flex={1}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.purple[600]}
          />
        }
      >
        <Box p={4}>
          {filteredAlerts.length === 0 ? (
            // Empty State
            <VStack space={4} alignItems="center" py={12}>
              <Box bg="gray.100" p={6} borderRadius="full">
                <Icon
                  as={Ionicons}
                  name="checkmark-circle"
                  size="4xl"
                  color="green.500"
                />
              </Box>
              <VStack space={2} alignItems="center">
                <Heading size="md" color="gray.700">
                  {t('budget:alertsCenter.emptyState.title', 'No Alerts')}
                </Heading>
                <Text color="gray.500" textAlign="center">
                  {t('budget:alertsCenter.emptyState.description', 'You\'re all caught up! Check back later for budget updates.')}
                </Text>
              </VStack>
            </VStack>
          ) : (
            // Alert Cards
            <VStack space={0}>
              {filteredAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onToggleRead={handleToggleRead}
                  onDelete={handleDelete}
                  t={t}
                />
              ))}
            </VStack>
          )}
        </Box>
      </ScrollView>
    </Box>
  );
};

export default AlertsCenterScreen;
